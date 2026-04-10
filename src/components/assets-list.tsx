"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { Asset } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Wallet, Loader2 } from "lucide-react";
import { toast } from "sonner";

export function AssetsList() {
  const { user } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    type: "savings",
    value: "",
  });

  useEffect(() => {
    if (!user) return;

    fetchAssets();

    // Subscribe to realtime updates
    if (!supabase) return;
    const channel = supabase
      .channel("assets-updates")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "assets",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          fetchAssets();
        }
      )
      .subscribe();

    return () => {
      if (supabase) supabase.removeChannel(channel);
    };
  }, [user]);

  const fetchAssets = async () => {
    if (!user || !supabase) return;

    setLoading(true);
    const { data, error } = await supabase
      .from("assets")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to fetch assets");
      console.error(error);
    } else {
      setAssets(data as Asset[]);
    }
    setLoading(false);
  };

  const handleCreate = () => {
    setEditingAsset(null);
    setFormData({
      name: "",
      type: "savings",
      value: "",
    });
    setDialogOpen(true);
  };

  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset);
    setFormData({
      name: asset.name,
      type: asset.type,
      value: asset.value.toString(),
    });
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this asset?")) return;
    if (!supabase) return;

    const { error } = await supabase.from("assets").delete().eq("id", id);

    if (error) {
      toast.error("Gagal menghapus aset");
      console.error(error);
    } else {
      toast.success("Aset dihapus");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user || !supabase) return;

    const value = parseFloat(formData.value);
    if (isNaN(value) || value < 0) {
      toast.error("Please enter a valid value");
      return;
    }

    const assetData = {
      user_id: user.id,
      name: formData.name,
      type: formData.type,
      value: value,
    };

    let error;

    if (editingAsset) {
      const result = await supabase
        .from("assets")
        .update(assetData)
        .eq("id", editingAsset.id);
      error = result.error;
    } else {
      const result = await supabase.from("assets").insert(assetData);
      error = result.error;
    }

    if (error) {
      toast.error(editingAsset ? "Gagal memperbarui aset" : "Gagal membuat aset");
      console.error(error);
    } else {
      toast.success(editingAsset ? "Aset diperbarui" : "Aset dibuat");
      setDialogOpen(false);
    }
  };

  const totalValue = assets.reduce((sum, asset) => sum + Number(asset.value), 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            Total Aset
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-3xl font-bold">
            Rp {totalValue.toLocaleString("id-ID")}
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            {assets.length} aset
          </p>
        </CardContent>
      </Card>

      <div className="flex justify-between items-center">
        <Button onClick={handleCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Tambah Aset
        </Button>
      </div>

      {assets.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Wallet className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-muted-foreground">Belum ada aset yang dilacak</p>
            <p className="text-sm text-muted-foreground mt-2">
              Tambahkan tabungan, investasi, atau aset lainnya
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assets.map((asset) => (
            <Card key={asset.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
                        <Wallet className="w-4 h-4 text-blue-600" />
                      </div>
                      <h3 className="font-semibold">{asset.name}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground capitalize mb-2">
                      Jenis: {asset.type}
                    </p>
                    <p className="text-2xl font-bold text-blue-600">
                      Rp {Number(asset.value).toLocaleString("id-ID")}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Ditambahkan {new Date(asset.created_at).toLocaleDateString("id-ID")}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleEdit(asset)}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(asset.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingAsset ? "Edit Aset" : "Tambah Aset"}
            </DialogTitle>
            <DialogDescription>
              {editingAsset
                ? "Perbarui detail aset"
                : "Lacak aset baru (tabungan, investasi, dll.)"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Nama</Label>
                <Input
                  id="name"
                  placeholder="contoh: Dana Darurat, Saham"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="type">Jenis</Label>
                <Input
                  id="type"
                  placeholder="contoh: tabungan, investasi, properti"
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="value">Nilai (Rp)</Label>
                <Input
                  id="value"
                  type="number"
                  placeholder="0"
                  value={formData.value}
                  onChange={(e) =>
                    setFormData({ ...formData, value: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <DialogFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Batal
              </Button>
              <Button type="submit">
                {editingAsset ? "Perbarui" : "Buat"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
