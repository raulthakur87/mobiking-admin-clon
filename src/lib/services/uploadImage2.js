import axios from "axios";

// export async function uploadImage2(file) {
//     if (!file) throw new Error("No file provided");

//     try {
//         const formData = new FormData();
//         formData.append("image", file);

//         const res = await axios.post("/api/images2", formData, {
//             headers: { "Content-Type": "multipart/form-data" },
//         });

//         if (res.status !== 200 || !res.data?.imageURL) {
//             throw new Error("Image upload failed");
//         }

//         return res.data.imageURL;
//     } catch (err) {
//         console.error("Upload error:", err);
//         throw err;
//     }
// }

export async function uploadImage2(file) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", "mobiking"); // cloudinary ka unsigned preset
    formData.append("folder", "mobiking");

    const res = await fetch(
        `https://api.cloudinary.com/v1_1/dywqruohq/image/upload`,
        {
            method: "POST",
            body: formData,
        }
    );

    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();
    return data.secure_url;
}
