from django.contrib import admin
from .models import User, Publication, Like, Comment, Follow

admin.site.register(User)
admin.site.register(Publication)
admin.site.register(Like)
admin.site.register(Comment)
admin.site.register(Follow)