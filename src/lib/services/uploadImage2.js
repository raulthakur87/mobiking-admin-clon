import axios from "axios";

export async function uploadImage2(file) {
    if (!file) throw new Error("No file provided");

    try {
        const formData = new FormData();
        formData.append("image", file);

        const res = await axios.post("/api/images2", formData, {
            headers: { "Content-Type": "multipart/form-data" },
        });

        if (res.status !== 200 || !res.data?.imageURL) {
            throw new Error("Image upload failed");
        }

        return res.data.imageURL;
    } catch (err) {
        console.error("Upload error:", err);
        throw err;
    }
}
