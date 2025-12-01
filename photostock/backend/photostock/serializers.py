from rest_framework import serializers
from .models import User, Publication, Like, Comment, Follow

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'name', 'bio', 'avatar', 'followers_count', 'following_count', 'date_joined')
        read_only_fields = ('id', 'date_joined', 'followers_count', 'following_count')

class PublicationSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Publication
        fields = ('id', 'user', 'caption', 'image', 'likes_count', 'comments_count', 'created_at')
        read_only_fields = ('id', 'created_at', 'user', 'likes_count', 'comments_count')

class CommentSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Comment
        fields = ('id', 'user', 'publication', 'text', 'created_at', 'updated_at')
        read_only_fields = ('id', 'user', 'created_at', 'updated_at')

class LikeSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    
    class Meta:
        model = Like
        fields = ('id', 'user', 'publication')
        read_only_fields = ('id', 'user')

class FollowSerializer(serializers.ModelSerializer):
    follower = UserSerializer(read_only=True)
    following = UserSerializer(read_only=True)
    
    class Meta:
        model = Follow
        fields = ('id', 'follower', 'following', 'created_at')
        read_only_fields = ('id', 'follower', 'created_at')