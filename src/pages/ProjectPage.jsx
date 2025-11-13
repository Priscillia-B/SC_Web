import NavBar from "../components/NavBar";
import "leaflet/dist/leaflet.css";
import Map from "../components/Map";

function ProjectPage() {
  return (
    <>
      < NavBar />
      <h1 className="text-4xl text-center mt-8">Voici la liste des projets disponibles</h1>
      <div className="h-[500px] w-full mt-6">
        <Map />
      </div>
   
    </>
  );
}
export default ProjectPage;