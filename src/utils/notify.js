import Swal from "sweetalert2";

export function notify(title, type = "success") {
  Swal.fire({
    title,
    icon: type,
    toast: true,
    position: "top-end",
    timer: 2000,
    showConfirmButton: false,
    timerProgressBar: true,
  });
}

export function errorPopUp(text = "", title = "Erreur", type = "error") {
  Swal.fire({
    title: title,
    icon: type,
    text: text,
  });
}
