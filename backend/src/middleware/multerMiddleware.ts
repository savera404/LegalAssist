import multer, { StorageEngine } from "multer";
import path from "path";

// Configure multer storage
const storage: StorageEngine = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, path.join(__dirname, "../../public")); // store in 'public/' directory
  },
  filename: function (_req, file, cb) {
    const uniquePrefix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `${uniquePrefix}-${file.originalname}`);
  },
});

// Initialize multer upload
export const upload = multer({ storage });
