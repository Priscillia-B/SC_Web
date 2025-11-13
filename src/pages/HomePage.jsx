import NavBar from "../components/NavBar";
import Map from "../components/Map";

export default function HomePage() {
  return (
    <>
      <NavBar />
      <h1 className="text-4xl text-center mt-8">Bienvenue sur StrasEvent</h1>
      <Map />
    </>
  );
}
