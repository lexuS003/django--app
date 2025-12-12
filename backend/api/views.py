from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Transaction, Seuil, Compte
from .serializers import TransactionSerializer, SeuilSerializer, CompteSerializer

# ------------------------
# Transactions
# ------------------------
class TransactionListCreateView(generics.ListCreateAPIView):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer


class TransactionRetrieveUpdateDestroyView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Transaction.objects.all()
    serializer_class = TransactionSerializer
    lookup_field = "id"


# ------------------------
# Seuil (standard CRUD)
# ------------------------
class SeuilListCreateView(generics.ListCreateAPIView):
    queryset = Seuil.objects.all()
    serializer_class = SeuilSerializer


class SeuilRetrieveUpdateView(generics.RetrieveUpdateAPIView):
    queryset = Seuil.objects.all()
    serializer_class = SeuilSerializer
    lookup_field = "id"


# ------------------------
# Seuil courant (simplifié pour front)
# ------------------------
class SeuilCurrentView(APIView):

    def get(self, request):
        seuil = Seuil.objects.first()
        if not seuil:
            return Response({"detail": "Aucun seuil défini"}, status=status.HTTP_204_NO_CONTENT)
        return Response(SeuilSerializer(seuil).data)

    def patch(self, request):
        seuil = Seuil.objects.first()
        if not seuil:
            seuil = Seuil.objects.create(valeur=request.data.get("valeur", 0))
            return Response(SeuilSerializer(seuil).data, status=status.HTTP_201_CREATED)

        serializer = SeuilSerializer(seuil, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


# ------------------------
# Compte (solde synchronisé + alertes)
# ------------------------
class CompteListCreateView(generics.ListCreateAPIView):
    queryset = Compte.objects.all()
    serializer_class = CompteSerializer


class CompteRetrieveUpdateView(generics.RetrieveUpdateAPIView):
    queryset = Compte.objects.all()
    serializer_class = CompteSerializer
    lookup_field = "id"


class CompteCurrentView(APIView):
    """
    GET → récupère solde + seuil + alerte si solde < seuil
    """
    def get(self, request):
        compte = Compte.objects.first()
        if not compte:
            return Response({"detail": "Aucun compte défini"}, status=status.HTTP_204_NO_CONTENT)

        data = CompteSerializer(compte).data
        data["alerte"] = False
        if compte.seuil and compte.solde < compte.seuil.valeur:
            data["alerte"] = True

        return Response(data)
