import Swal from "sweetalert2";

export default function notify(title, type = "success") {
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
