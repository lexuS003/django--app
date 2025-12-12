from rest_framework import serializers
from .models import Transaction, Seuil, Compte

class TransactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Transaction
        fields = ["id", "text", "amount", "created_at"]
        read_only_fields = ["id", "created_at"]

class SeuilSerializer(serializers.ModelSerializer):
    class Meta:
        model = Seuil
        fields = ["id", "valeur", "updated_at"]
        read_only_fields = ["id", "updated_at"]

class CompteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Compte
        fields = ["id", "solde", "seuil"]
        read_only_fields = ["id"]
