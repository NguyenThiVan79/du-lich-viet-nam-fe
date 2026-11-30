import { useState } from "react";

function ImageContent({ src, alt, compact = false, ...props }) {
    const [failed, setFailed] = useState(false);
    if (!src || failed) return <div className={`travel-image-fallback${compact ? " travel-image-compact" : ""}`}
        role="img" aria-label={`Ảnh ${alt} đang cập nhật`}>
        <span aria-hidden="true">{compact ? "✦" : "Ảnh đang cập nhật"}</span>
    </div>;
    return <img {...props} src={src} alt={alt} onError={() => setFailed(true)} />;
}

export default function TravelImage(props) {
    return <ImageContent key={props.src} {...props} />;
}
