import { baseUrl } from "../../../apiUrl.js";

export default function ImageGallery({ imageList }) {
  if (!imageList || imageList.length === 0) {
    return (
      <div className="mt-5 text-left">
        <strong>
          <h4>Photos :</h4>
        </strong>
        <p className="mb-5 text-gray-500">
          Aucune photo n'est disponible pour cette mesure.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-5 text-left max-h-52 overflow-y-auto">
      <strong>
        <h4>Photos ({imageList.length}) :</h4>
      </strong>
      <div className="flex gap-2 overflow-x-auto pt-2 pb-2">
        {imageList.map((img, index) => (
          <img
            key={index}
            src={`${baseUrl}${img.url}`}
            alt="Mesure Photo"
            className="min-w-[100px] h-24 object-cover rounded-md cursor-pointer"
            onClick={() => window.open(`${baseUrl}${img.url}`, "_blank")}
          />
        ))}
      </div>
    </div>
  );
}
