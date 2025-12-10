from django.urls import path

from . import views

urlpatterns = [    
    path('feed/', views.FeedViewSet.as_view({'get': 'list'}), name='feed'),
    path('users/<int:user_id>/publications/', views.UserPublicationsViewSet.as_view({'get': 'list'}), name='user-publications'),
    path('publications/<uuid:id>/like/', 
         views.PublicationViewSet.as_view({'post': 'like_action'}), 
         name='publication-like'),
    path('publications/<uuid:id>/comments/', 
         views.PublicationViewSet.as_view({'get': 'comments_list', 'post': 'add_comment'}), 
         name='publication-comments'),
]