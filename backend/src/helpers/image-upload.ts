import multer from "multer";
import path from "path";

const imageUpload = (folder: string) => {
  
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      
      const uploadPath = path.join(process.cwd(), 'uploads', folder);
      
      cb(null, uploadPath);
    },
    filename: (req, file, cb) => {
      cb(null, Date.now() + path.extname(file.originalname));
    },
  });

  return multer({
    storage: storage,
    fileFilter(req, file, cb) {
      if (!file.originalname.match(/\.(png|jpg|jpeg)$/)) {
        return cb(new Error("Por favor, envie apenas png ou jpg!"));
      }
      cb(null, true);
    },
  });
};

export default imageUpload;