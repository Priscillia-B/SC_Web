import { useState } from "react";
import NewMemberButton from "./NewMemberButton";
import MemberForm from "./MemberForm";
import MemberCard from "./MemberCard";

export default function PeopleMember({
  member,
  handleUpdate,
  handleDelete,
  isNew,
  handleAdd,
}) {
  const [isEditing, setIsEditing] = useState(false);

  const onSave = (e) => {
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

  if (isNew && !isEditing) {
    return <NewMemberButton onClick={() => setIsEditing(true)} />;
  }

  const containerClass = `bg-white rounded-xl shadow-sm border border-gray-200 transition-all duration-300 group ${
    isEditing
      ? "p-6 ring-2 ring-blue-500/20 shadow-md"
      : "p-4 hover:shadow-lg hover:border-blue-200"
  }`;

  return (
    <div className={containerClass}>
      {isEditing ? (
        <MemberForm
          member={member}
          isNew={isNew}
          onSave={onSave}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <MemberCard
          member={member}
          onEdit={() => setIsEditing(true)}
          onDelete={() => handleDelete(member.id)}
        />
      )}
    </div>
  );
}
