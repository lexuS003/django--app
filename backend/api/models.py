from django.db import models
import uuid

# ------------------------
# Transaction
# ------------------------
class Transaction(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    text = models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.text} ({self.amount})"


# ------------------------
# Seuil
# ------------------------
class Seuil(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    valeur = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Seuil"
        verbose_name_plural = "Seuils"

    def __str__(self):
        return f"Seuil actuel : {self.valeur}"


# ------------------------
# Compte
# ------------------------
class Compte(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    solde = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    seuil = models.ForeignKey(Seuil, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"Compte: Solde={self.solde}, Seuil={self.seuil.valeur if self.seuil else 'Non défini'}"
