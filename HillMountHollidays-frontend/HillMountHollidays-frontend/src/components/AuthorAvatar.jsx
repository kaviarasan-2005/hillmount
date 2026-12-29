import { mediaUrl } from "../utils/media";
import { useState } from "react";
import { API } from "./adminComponents/apiHelper";

export default function AuthorAvatar({ blog, className = "w-8 h-8" }) {
  const [failed, setFailed] = useState("");
  const image = blog.authorImage;
  const src = image?.startsWith("/") ? mediaUrl(image) : image;
  // Team photos are full-body portraits with the face at the top centre — zoom in on the face.
  const faceCrop = /\/uploads\/team\//.test(image || "") ? { transform: "scale(2.5)", transformOrigin: "54% 5%" } : undefined;
  return (
    <span className={`${className} shrink-0 overflow-hidden rounded-full bg-blue-50 border border-blue-100 inline-flex items-center justify-center text-xs font-bold text-[#175384]`}>
      {src && failed !== src
        ? <img src={src} alt={blog.author || "Author"} onError={() => setFailed(src)} className="w-full h-full object-cover" style={faceCrop} loading="lazy" />
        : blog.author?.[0]?.toUpperCase() || "H"}
    </span>
  );
}
