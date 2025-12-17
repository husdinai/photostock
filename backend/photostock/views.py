from rest_framework import viewsets, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from .models import *
from .serializers import *
from django.db.models import Q
from django.shortcuts import get_object_or_404
class UserRegistrationView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user, context={'request': request}).data,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class UserLoginView(APIView):
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserLoginSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            user = serializer.validated_data['user']
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': UserSerializer(user, context={'request': request}).data,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            })
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        serializer = UserSerializer(request.user, context={'request': request})
        return Response(serializer.data)
    
    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True, context={'request': request})
        if serializer.is_valid():
            # Check if username is being changed and if it already exists
            if 'username' in request.data and request.data['username'] != request.user.username:
                if User.objects.filter(username=request.data['username']).exclude(id=request.user.id).exists():
                    return Response({'username': ['A user with that username already exists.']}, status=status.HTTP_400_BAD_REQUEST)
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

class PublicationViewSet(viewsets.ModelViewSet):
    queryset = Publication.objects.all().select_related('user').order_by('-created_at')
    serializer_class = PublicationSerializer
    lookup_field = 'id'
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def like_action(self, request, id=None):
        publication = self.get_object()
        user = request.user
        
        like, created = Like.objects.get_or_create(
            user=user,
            publication=publication
        )
        
        if created:
            publication.likes_count += 1
            publication.save()
            return Response({'status': 'liked', 'likes_count': publication.likes_count})
        else:
            like.delete()
            publication.likes_count -= 1
            publication.save()
            return Response({'status': 'unliked', 'likes_count': publication.likes_count})

    def comments_list(self, request, id=None):
        publication = self.get_object()
        comments = publication.comments.all().select_related('user')
        serializer = CommentSerializer(comments, many=True, context={'request': request})
        return Response(serializer.data)

    def add_comment(self, request, id=None):
        publication = self.get_object()
        print("Request data:", request.data)  # Debug log
        
        # Add publication to the data before validation
        comment_data = request.data.copy()
        comment_data['publication'] = publication.id
        
        serializer = CommentSerializer(data=comment_data, context={'request': request})
        
        if serializer.is_valid():
            comment = serializer.save(user=request.user)
            publication.comments_count += 1
            publication.save()
            return Response(CommentSerializer(comment, context={'request': request}).data,
                          status=status.HTTP_201_CREATED)
        print("Serializer errors:", serializer.errors)  # Debug log
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all().select_related('user')
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class LikeViewSet(viewsets.ModelViewSet):
    queryset = Like.objects.all().select_related('user', 'publication')
    serializer_class = LikeSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class FollowViewSet(viewsets.ModelViewSet):
    queryset = Follow.objects.all().select_related('follower', 'following')
    serializer_class = FollowSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        following_user = serializer.validated_data.get('following')
        if following_user == self.request.user:
            raise serializers.ValidationError("You cannot follow yourself")
        serializer.save(follower=self.request.user)

class FeedViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]
    def list(self, request):
        followed_users = User.objects.filter(followers__follower=request.user)
        publications = Publication.objects.filter(
            Q(user__in=followed_users) | Q(user=request.user)
        ).select_related('user').order_by('-created_at')
        
        serializer = PublicationSerializer(publications, many=True, context={'request': request})
        return Response(serializer.data)

class UserPublicationsViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def list(self, request, user_id=None):
        user = get_object_or_404(User, id=user_id)
        publications = Publication.objects.filter(user=user).select_related('user').order_by('-created_at')
        serializer = PublicationSerializer(publications, many=True, context={'request': request})
        return Response(serializer.data)
    
class FollowUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, user_id):
        user_to_follow = get_object_or_404(User, id=user_id)
        
        if user_to_follow == request.user:
            return Response(
                {'error': 'You cannot follow yourself'}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        follow, created = Follow.objects.get_or_create(
            follower=request.user,
            following=user_to_follow
        )

        if created:
            request.user.following_count += 1
            user_to_follow.followers_count += 1
            request.user.save()
            user_to_follow.save()
            return Response({'status': 'followed'})
        else:
            follow.delete()
            request.user.following_count -= 1
            user_to_follow.followers_count -= 1
            request.user.save()
            user_to_follow.save()
            return Response({'status': 'unfollowed'})
        
class UnfollowUserView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request, user_id):
        try:
            user_to_unfollow = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=404)
        
        # Check if current user is actually following
        if not request.user.following.filter(id=user_id).exists():
            return Response({'error': 'Not following this user'}, status=400)
        
        # Remove from following
        request.user.following.remove(user_to_unfollow)
        
        # Return updated counts
        return Response({
            'message': f'Unfollowed {user_to_unfollow.username}',
            'is_following': False,
            'following_count': request.user.following.count(),
            'followers_count': user_to_unfollow.followers.count()
        }, status=200)

class FollowersListView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        followers = User.objects.filter(following__follower=request.user)
        serializer = UserSerializer(followers, many=True, context={'request': request})
        return Response(serializer.data)

class FollowingListView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        following = User.objects.filter(followers__following=request.user)
        serializer = UserSerializer(following, many=True, context={'request': request})
        return Response(serializer.data)