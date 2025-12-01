from rest_framework import viewsets, status
from rest_framework.response import Response
from .models import *
from .serializers import *

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

class PublicationViewSet(viewsets.ModelViewSet):
    queryset = Publication.objects.all().select_related('user').order_by('-created_at')
    serializer_class = PublicationSerializer
    lookup_field = 'id'
    
    def perform_create(self, serializer):
        demo_user = User.objects.first()
        if demo_user:
            serializer.save(user=demo_user)
        else:
            demo_user = User.objects.create_user(
                username='demo',
                name='Demo User',
                password='password123'
            )
            serializer.save(user=demo_user)

    def like_action(self, request, id=None):
        publication = self.get_object()
        demo_user = User.objects.first()
        
        if not demo_user:
            return Response({'error': 'No users available'}, status=status.HTTP_400_BAD_REQUEST)
        
        like, created = Like.objects.get_or_create(
            user=demo_user,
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
        serializer = CommentSerializer(comments, many=True)
        return Response(serializer.data)

    def add_comment(self, request, id=None):
        publication = self.get_object()
        demo_user = User.objects.first()
        
        if not demo_user:
            return Response({'error': 'No users available'}, status=status.HTTP_400_BAD_REQUEST)
        
        serializer = CommentSerializer(data=request.data)
        if serializer.is_valid():
            comment = serializer.save(user=demo_user, publication=publication)
            publication.comments_count += 1
            publication.save()
            return Response(CommentSerializer(comment).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all().select_related('user')
    serializer_class = CommentSerializer
    
    def perform_create(self, serializer):
        demo_user = User.objects.first()
        if demo_user:
            serializer.save(user=demo_user)

class LikeViewSet(viewsets.ModelViewSet):
    queryset = Like.objects.all().select_related('user', 'publication')
    serializer_class = LikeSerializer
    
    def perform_create(self, serializer):
        demo_user = User.objects.first()
        if demo_user:
            serializer.save(user=demo_user)

class FollowViewSet(viewsets.ModelViewSet):
    queryset = Follow.objects.all().select_related('follower', 'following')
    serializer_class = FollowSerializer
    
    def perform_create(self, serializer):
        demo_user = User.objects.first()
        if demo_user:
            following_user = serializer.validated_data.get('following')
            if following_user == demo_user:
                raise serializers.ValidationError("You cannot follow yourself")
            serializer.save(follower=demo_user)

class FeedViewSet(viewsets.ViewSet):
    def list(self, request):
        publications = Publication.objects.all().select_related('user').order_by('-created_at')
        serializer = PublicationSerializer(publications, many=True)
        return Response(serializer.data)

class UserPublicationsViewSet(viewsets.ViewSet):
    def list(self, request, user_id=None):
        publications = Publication.objects.filter(user_id=user_id).select_related('user').order_by('-created_at')
        serializer = PublicationSerializer(publications, many=True)
        return Response(serializer.data)