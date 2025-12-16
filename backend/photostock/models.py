from django.db import models
from django.contrib.auth.models import AbstractUser
from django.core.validators import FileExtensionValidator
from django.utils import timezone
import uuid

class User(AbstractUser):
    username = models.CharField(
        max_length=150,
        unique=True,
    )
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
    email = models.EmailField('email address', unique=True)
    name = models.CharField(max_length=200)
    bio = models.TextField(max_length=500, blank=True)
    avatar = models.ImageField(upload_to='avatar/', blank=True, null=True)
    followers_count = models.PositiveIntegerField(default=0)
    following_count = models.PositiveIntegerField(default=0)
    
    groups = models.ManyToManyField(
        'auth.Group',
        related_name='photostock_user_set',
        blank=True,
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='photostock_user_set',
        blank=True,
    )
    
    def __str__(self):
        return self.email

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
