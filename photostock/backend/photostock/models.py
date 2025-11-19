from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import FileExtensionValidator
from django.utils import timezone
import uuid

class User(AbstractUser):
    username = models.CharField(unique=True, max_length=30)
    name = models.TextField(max_length=200)
    email = models.EmailField()
    bio = models.TextField(max_length=500, blank=True)
    avatar = models.ImageField(upload_to='avatar/')
    followers_count = models.PositiveIntegerField(default=0)
    following_count = models.PositiveIntegerField(default=0)
    
    def __str__(self):
        return self.username

class Publication(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='publication')
    caption = models.TextField(max_length=1000, blank=True)
    image = models.ImageField(upload_to='images/')
    likes_count = models.PositiveIntegerField(default=0)
    comments_count = models.PositiveIntegerField(default=0) 
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.user.username}'s publication id={self.id} - {self.created_at.strftime('%Y-%m-%d')}"

class Like(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='likes')
    publication = models.ForeignKey(Publication, on_delete=models.CASCADE, related_name='likes')    
    
    def __str__(self):
        return f"{self.user.username} liked {self.publication}"

class Comment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='comments')
    publication = models.ForeignKey(Publication, on_delete=models.CASCADE, related_name='comments')
    text = models.TextField(max_length=1000)    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.user.username}: {self.text[:50]}..."

class Follow(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    follower = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='following'
    )
    following = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='followers'
    )    
    def __str__(self):
        return f"{self.follower.username} follows {self.following.username}"
