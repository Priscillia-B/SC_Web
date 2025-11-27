import { useState } from "react";
export default function PeopleMember({
  member,
  handleUpdate,
  handleDelete,
  isNew,
  handleAdd,
}) {
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    const firstname = e.target.firstname.value;
    const lastname = e.target.lastname.value;
    const email = e.target.email.value;

    if (isNew) {
      handleAdd({ firstname, lastname, email });
      setIsEditing(false);
      e.target.reset();
    } else {
      handleUpdate({ ...member, firstname, lastname, email });
      setIsEditing(false);
    }
  };

  return (
    <div className="bg-white p-4 mb-4 rounded-lg shadow">
      {isEditing ? (
        <form className="flex flex-col" onSubmit={handleSave}>
          <input
            className="border p-2 mb-2 w-full"
            id="firstname"
            type="text"
            defaultValue={member?.firstname}
            placeholder="Prénom"
            required
          />
          <input
            className="border p-2 mb-2 w-full"
            id="lastname"
            type="text"
            defaultValue={member?.lastname}
            placeholder="Nom"
            required
          />
          <input
            className="border p-2 mb-2 w-full"
            id="email"
            type="email"
            defaultValue={member?.email}
            placeholder="Email"
            required
          />
          <div className="flex gap-2">
            <button
              className="mt-2 px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 cursor-pointer"
              type="submit"
            >
              Enregistrer
            </button>
            <button
              className="mt-2 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 cursor-pointer"
              onClick={() => setIsEditing(false)}
              type="button"
            >
              Annuler
            </button>
          </div>
        </form>
      ) : isNew ? (
        <button
          className="w-full py-2 bg-green-500 text-white rounded hover:bg-green-600 cursor-pointer font-bold"
          onClick={() => setIsEditing(true)}
        >
          Ajouter un personnel
        </button>
      ) : (
        <>
          <h2 className="text-2xl font-semibold">
            {member.firstname} {member.lastname}
          </h2>
          <p className="text-gray-600">{member.email}</p>
          <div className="flex gap-2">
            <button
              className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer"
              onClick={() => setIsEditing(true)}
            >
              Modifier
            </button>
            <button
              className="mt-2 px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 cursor-pointer"
              onClick={() => handleDelete(member.id)}
            >
              Supprimer
            </button>
          </div>
        </>
      )}
    </div>
  );
}
