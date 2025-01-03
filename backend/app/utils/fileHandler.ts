import multer from "multer";
import path from "path";
import fs from "fs";

const tempPath = process.env.TEMP_UPLOAD_PATH ? process.env.TEMP_UPLOAD_PATH : "./uploads/temp/";
const permanentPath = process.env.PERMANENT_UPLOAD_PATH
	? process.env.PERMANENT_UPLOAD_PATH
	: "./uploads/permanent/";

// The storage configuration for Multer.
const tempStorage = multer.diskStorage({
	// The destination folder, where the incoming files are saved.
	destination: (req, file, cb) => {
		if (!fs.existsSync(tempPath)) {
			// If the path doesn't exist, create it.
			fs.mkdirSync(tempPath, { recursive: true });
		}
		cb(null, tempPath);
	},
	// Generate randomized filename for the incoming files.
	filename: (req, file, cb) => {
		const ext = path.extname(file.originalname);
		const filename = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${ext}`;
		cb(null, filename);
	}
});

// Middleware for handling file uploads using Multer.
export const fileUpload = multer({
	storage: tempStorage,
	// Custom file filter function to check if the file has a safe extension.
	fileFilter: function (req, file, cb) {
		if (isSafeFile(file.originalname)) {
			cb(null, true);
		} else {
			req.fileValidationError = "Forbidden extension";
			cb(null, false, req.fileValidationError);
		}
	}
});

/**
 * Checks if a given filename has a safe extension based on a predefined list.
 *
 * @param {string} filename - The name of the file including its extension.
 * @returns {boolean} Returns true if the file has a safe extension, false otherwise.
 */
const isSafeFile = (filename: string): boolean => {
	const allowedExtensions = [
		".txt",
		".doc",
		".docx",
		".xlsx",
		".pdf",
		".jpeg",
		".jpg",
		".png",
		".gif",
		".zip",
		".rar",
		".7z"
	];
	const extension = path.extname(filename).toLowerCase();
	return allowedExtensions.includes(extension);
};

/**
 * Moves the files in to permanent storage and deletes from temporary storage.
 *
 * @param {Array} files - List of files to be transferred.
 * @param {String} directories - The directory where the files are transferred to.
 * @returns {void}
 */
export const moveFilesToPermanent = (files: any, directories: string): void => {
	const permanentDir = path.join(permanentPath, directories);
	fs.mkdirSync(permanentDir, { recursive: true });

	for (const file of files) {
		const tempDir = path.join(tempPath, file.filename);
		const destinationPath = path.join(permanentDir, file.filename);
		fs.rename(tempDir, destinationPath, (err) => {
			if (err) {
				console.error(`Error moving file: ${err.message}`);
			}
		});
	}
};

/**
 * Deletes all files in the temporary file folder.
 *
 * @returns {void}
 */
export const clearAllTempFiles = (): void => {
	const resolvedPath = path.resolve(tempPath);

	if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isDirectory()) {
		const files = fs.readdirSync(resolvedPath);
		files.forEach((file) => {
			const filePath = path.join(resolvedPath, file);
			fs.unlinkSync(filePath);
		});
		console.log(`Files in directory ${resolvedPath} cleared.`);
	} else {
		console.error(`Directory ${resolvedPath} does not exist.`);
	}
};

/**
 * Deletes all files in the temporary file folder.
 * @param {Array} fileArray - List of files to be deleted from the temp folder.
 * @returns {void}
 */
export const clearTempRequestFiles = (fileArray: any): void => {
	const resolvedPath = path.resolve(tempPath);

	if (fs.existsSync(resolvedPath) && fs.statSync(resolvedPath).isDirectory()) {
		fileArray.forEach((file) => {
			const filePath = path.join(resolvedPath, file.filename);
			if (fs.existsSync(filePath)) {
				fs.unlinkSync(filePath);
			} else {
				console.log("File not found:", filePath);
			}
		});
		console.log(`Requestfiles in directory ${resolvedPath} cleared.`);
	} else {
		console.error(`Directory ${resolvedPath} does not exist.`);
	}
};

/**
 * Deletes file from the permanent file folder.
 * @param {string} fileName - Filename of the file to be deleted.
 * @param {string} directories - Path where the file is found.
 * @returns {void}
 */
export const deleteFile = (fileName: string, directories: string): void => {
	const resolvedPath = path.resolve(permanentPath);
	const filePath = path.join(resolvedPath, directories, fileName);

	if (fs.existsSync(filePath)) {
		fs.unlinkSync(filePath);
	} else {
		console.log("File not found:", filePath);
	}
};

/**
 * Retrieves a readable stream for a file with the given fileName and directories.
 *
 * @param {string} fileName - The name of the file to retrieve.
 * @param {string} directories - The subdirectories where the file is located.
 * @returns {ReadStream|null} Returns a readable stream for the file if it exists, or null if the file is not found.
 */
export const getFileStream = (fileName: string, directories: string): any => {
	const resolvedPath = path.resolve(permanentPath);
	const filePath = path.join(resolvedPath, directories, fileName);
	if (fs.existsSync(filePath)) {
		const fileStream = fs.createReadStream(filePath);
		return fileStream;
	}
	return null;
};

/**
 * Extracts and returns an array of objects containing original and generated filenames from an array of files.
 *
 * @param {Array<Object>} files - An array of file objects, typically received in a request.
 * @returns {Array<Object>} Returns an array of objects with original and generated filenames, or an empty array if the input is invalid or empty.
 *
 */
export const returnRequestFilenames = (files: any): any => {
	if (files && Array.isArray(files)) {
		const fileNames = files.map((file) => ({
			originalname: file.originalname,
			filename: file.filename
		}));
		return fileNames;
	}
	return [];
};
