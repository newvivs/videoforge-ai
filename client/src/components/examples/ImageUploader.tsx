import { useState } from "react";
import { ImageUploader, type UploadedImage } from "../ImageUploader";

export default function ImageUploaderExample() {
  const [images, setImages] = useState<UploadedImage[]>([]);
  
  return (
    <div className="w-full max-w-3xl mx-auto p-4">
      <ImageUploader
        images={images}
        onImagesChange={setImages}
        maxImages={10}
      />
    </div>
  );
}
