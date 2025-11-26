import { useState, useEffect } from "react";
import { get_staff } from "../api.js";
import StaffMember from "../components/StaffMember.jsx";
import Swal from "sweetalert2";

export default function StaffPage() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function getStaff() {
      try {
        const data = await get_staff();
        setStaff(data);
      } catch (err) {
        setError(err.message || "Erreur lors du chargement des personnels");
      } finally {
        setLoading(false);
      }
    }

    getStaff();
  }, []);

  const handleAdd = (newMember) => {
    setStaff([...staff, newMember]);
  };

  const handleUpdate = (updatedMember) => {
    setStaff(
      staff.map((member) =>
        member.id === updatedMember.id ? updatedMember : member
      )
    );
  };

  const handleDelete = (memberId) => {
    Swal.fire({
      title: `Êtes-vous sûr de vouloir supprimer ce personnel ?`,
      text: "Cette action est irréversible.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Supprimer",
      cancelButtonText: "Annuler",
    }).then((result) => {
      if (result.isConfirmed) {
        setStaff(staff.filter((member) => member.id !== memberId));
        Swal.fire("Supprimé !", "Le personnel a été supprimé.", "success");
      }
    });
  };

  if (loading) {
    return <p className="text-center mt-8">Chargement...</p>;
  }

  if (error) {
    return <p className="text-center text-red-500 mt-8">{error}</p>;
  }

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-100">
      <h1 className="text-4xl text-center mt-8">Gestion des personnels</h1>
      <div className="flex flex-col w-full max-w-4xl p-8">
        {staff.map((member, index) => (
          <StaffMember
            key={index}
            member={member}
            handleDelete={handleDelete}
            handleUpdate={handleUpdate}
          />
        ))}
        <StaffMember isNew={true} handleAdd={handleAdd} />
      </div>
    </div>
  );
}
