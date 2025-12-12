"use client";

import { useEffect, useState } from "react";
import api from "./api";
import toast from "react-hot-toast";
import { 
  Activity, ArrowDown, ArrowUpCircle, PlusCircle, Trash, 
  TrendingDown, TrendingUp, Wallet, AlertTriangle 
} from "lucide-react";

type Transaction = {
  id: string;
  text: string;
  amount: number;
  created_at: string;
};

type Seuil = {
  id: string;
  valeur: number;
  updated_at: string;
};

export default function Home() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [text, setText] = useState<string>("");
  const [amount, setAmount] = useState<number | "">("");
  const [loading, setLoading] = useState(false);

  const [seuil, setSeuil] = useState<Seuil | null>(null);

  // ---------------- Transactions ----------------
  const getTransactions = async () => {
    try {
      const res = await api.get<Transaction[]>("transactions/");
      setTransactions(res.data);
    } catch (error) {
      console.error("Erreur chargement transactions", error);
      toast.error("Erreur chargement transactions");
    }
  };

  const deleteTransactions = async (id: string) => {
    try {
      await api.delete(`transactions/${id}/`);
      getTransactions();
      toast.success("Transaction supprimée");
    } catch (error) {
      console.error("Erreur suppression transaction", error);
      toast.error("Erreur suppression transaction");
    }
  };

  const addTransactions = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (!text || amount === "" || isNaN(Number(amount))) {
      toast.error("Merci de remplir texte et montant");
      return;
    }
    setLoading(true);
    try {
      await api.post<Transaction>(`transactions/`, {
        text,
        amount: Number(amount),
      });
      getTransactions();
      (document.getElementById("my_modal_3") as HTMLDialogElement)?.close();
      toast.success("Transaction ajoutée avec succès");
      setText("");
      setAmount("");
    } catch (error) {
      console.error("Erreur ajout transaction", error);
      toast.error("Erreur ajout transaction");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- Calculs ----------------
  const amounts = transactions.map((t) => Number(t.amount) || 0);
  const balance = amounts.reduce((acc, item) => acc + item, 0);
  const income = amounts.filter((a) => a > 0).reduce((acc, item) => acc + item, 0);
  const expense = amounts.filter((a) => a < 0).reduce((acc, item) => acc + item, 0);
  const ratio = income > 0 ? Math.min((Math.abs(expense) / income) * 100, 100) : 0;

  // ---------------- Seuil lié aux dépenses ----------------
  useEffect(() => {
    const updateSeuilFromDepense = async () => {
      const newSeuilValue = Math.abs(expense); // ou une autre logique, par ex: *2
      try {
        if (seuil) {
          await api.put(`seuil/${seuil.id}/`, { valeur: newSeuilValue });
        } else {
          const res = await api.post<Seuil>(`seuil/`, { valeur: newSeuilValue });
          setSeuil(res.data);
        }
        setSeuil((prev) => prev ? { ...prev, valeur: newSeuilValue } : seuil);
      } catch (error) {
        console.error("Erreur mise à jour seuil automatique", error);
        toast.error("Erreur mise à jour seuil automatique");
      }
    };

    updateSeuilFromDepense();
  }, [expense]); // 🔹 déclenché à chaque changement des dépenses

  const depasse = seuil && Math.abs(expense) > seuil.valeur;

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString("fr-FR", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // ---------------- useEffect initial ----------------
  useEffect(() => {
    getTransactions();
  }, []);

  return (
    <div className="w-full md:w-2/3 flex flex-col gap-4 mx-auto p-2">

      {/* --- Bloc Seuil --- */}
      <div className="rounded-2xl border-2 border-primary/10 border-dashed bg-primary/5 p-5">
        <div className="flex justify-between items-center">
          <div className="badge badge-soft badge-primary gap-2">
            <Wallet className="w-4 h-4" />
            Seuil de dépenses
          </div>
        </div>
        <div className="stat-value mt-2">
          {seuil?.valeur !== undefined ? `${Number(seuil.valeur).toFixed(2)} $` : "Non défini"}
        </div>
        {depasse && (
          <div className="mt-2 text-error flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Attention : Dépenses supérieures au seuil !
          </div>
        )}
      </div>

      {/* --- Stats existantes --- */}
      <div className="flex flex-col md:flex-row justify-between rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5 gap-4">
        <div className="flex flex-col gap-1">
          <div className="badge badge-soft">
            <Wallet className="w-4 h-4" /> Solde
          </div>
          <div className="stat-value">{balance.toFixed(2)} $</div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="badge badge-soft badge-success">
            <ArrowUpCircle className="w-4 h-4" /> Revenus
          </div>
          <div className="stat-value">{income.toFixed(2)} $</div>
        </div>

        <div className="flex flex-col gap-1">
          <div className="badge badge-soft badge-error">
            <ArrowDown className="w-4 h-4" /> Dépenses
          </div>
          <div className="stat-value">{expense.toFixed(2)} $</div>
        </div>
      </div>

      {/* --- Progress bar --- */}
      <div className="rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5 p-5">
        <div className="flex justify-between items-center mb-1">
          <div className="badge badge-soft badge-warning gap-1">
            Dépense vs Revenus
            <Activity className="w-4 h-4" />
          </div>
          <div>{ratio.toFixed(0)}%</div>
        </div>
        <progress
          className="progress progress-warning w-full"
          value={ratio}
          max={100}
        ></progress>
      </div>

      {/* --- Bouton modal transaction --- */}
      <button
        className="btn btn-warning"
        onClick={() =>
          (document.getElementById("my_modal_3") as HTMLDialogElement).showModal()
        }
      >
        <PlusCircle className="w-4 h-4" />
        Ajouter une transaction
      </button>

      {/* --- Tableau transactions --- */}
      <div className="overflow-x-auto rounded-2xl border-2 border-warning/10 border-dashed bg-warning/5">
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Description</th>
              <th>Montant</th>
              <th>Date</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t, index) => (
              <tr key={t.id}>
                <th>{index + 1}</th>
                <td className="font-semibold">{t.text}</td>
                <td className="flex items-center gap-2">
                  {t.amount > 0 ? (
                    <TrendingUp className="text-success w-6 h-6" />
                  ) : (
                    <TrendingDown className="text-error w-6 h-6" />
                  )}
                  {t.amount > 0 ? `+${t.amount}` : `${t.amount}`}
                </td>
                <td>{formatDate(t.created_at)}</td>
                <td>
                  <button
                    onClick={() => deleteTransactions(t.id)}
                    className="btn btn-sm btn-error btn-soft"
                    title="Supprimer"
                  >
                    <Trash className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* --- Modal transaction --- */}
      <dialog id="my_modal_3" className="modal backdrop-blur">
        <div className="modal-box border-2 border-warning/10 border-dashed">
          <form method="dialog">
            <button className="btn btn-sm btn-circle btn-ghost absolute right-2 top-2">✕</button>
          </form>
          <h3 className="font-bold text-lg">Ajouter une transaction</h3>
          <div className="flex flex-col gap-4 mt-4">
            <div className="flex flex-col gap-2">
              <label htmlFor="label">Texte</label>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Entrez le texte..."
                className="input w-full"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="label">Montant (négatif = dépense, positif = revenu)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) =>
                  setAmount(e.target.value === "" ? "" : Number(e.target.value))
                }
                placeholder="Entrez le montant"
                className="input w-full"
              />
            </div>
            <button
              className="w-full btn btn-warning"
              onClick={addTransactions}
              disabled={loading}
            >
              <PlusCircle className="w-4 h-4" />
              Ajouter
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
