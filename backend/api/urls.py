from django.urls import path
from . import views

urlpatterns = [
    # ------------------------
    # Transactions
    # ------------------------
    path("transactions/", views.TransactionListCreateView.as_view(), name="transactions-list"),
    path("transactions/<uuid:id>/", views.TransactionRetrieveUpdateDestroyView.as_view(), name="transactions-detail"),

    # ------------------------
    # Seuil
    # ------------------------
    path("seuil/", views.SeuilListCreateView.as_view(), name="seuil-list-create"),
    path("seuil/<uuid:id>/", views.SeuilRetrieveUpdateView.as_view(), name="seuil-update"),
    path("seuil/current/", views.SeuilCurrentView.as_view(), name="seuil-current"),

    # ------------------------
    # Compte
    # ------------------------
    path("compte/", views.CompteListCreateView.as_view(), name="compte-list-create"),
    path("compte/<uuid:id>/", views.CompteRetrieveUpdateView.as_view(), name="compte-update"),
    path("compte/current/", views.CompteCurrentView.as_view(), name="compte-current"),
]
