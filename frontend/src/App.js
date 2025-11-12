import React, { useState } from 'react';
import axios from 'axios';

// CONFIGURATION: S3 bucket name for uploads. Must match your AWS setup.
const S3_BUCKET_NAME = 'kanha-image-recognition-app-123'; 

// Mock data structure to show expected output (The real data goes into DynamoDB)
const mockDynamoDBData = [
    {
        imageName: 'example-cat.jpg',
        labels: ['Animal', 'Pet', 'Mock Data'],
        bucketName: S3_BUCKET_NAME,
        timestamp: 1678886400000,
    },
];

const App = () => {
    const [file, setFile] = useState(null);
    const [images, setImages] = useState(mockDynamoDBData); 
    const [loading, setLoading] = useState(false);
    const [uploadMessage, setUploadMessage] = useState('Select an image to start.');

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setFile(e.target.files[0]);
            setUploadMessage(`File selected: ${e.target.files[0].name}`);
        }
    };

    const handleUpload = async () => {
        if (!file) {
            setUploadMessage('Please select a file first.');
            return;
        }

        setLoading(true);
        setUploadMessage(`Uploading "${file.name}" to S3...`);

        // S3 Direct Upload URL (This is the public URL where the file will be stored)
        const url = `https://${S3_BUCKET_NAME}.s3.amazonaws.com/${file.name}`;

        try {
            // Performing the direct PUT request to S3. This requires CORS setup.
            await axios.put(url, file, {
                headers: {
                    'Content-Type': file.type,
                },
            });

            setUploadMessage(`Upload successful! AWS Lambda is now processing.`);

            // Add a placeholder item immediately to show the user the process started
            const newImage = {
                imageName: file.name,
                labels: ["(Processing in AWS...)"],
                bucketName: S3_BUCKET_NAME,
                timestamp: Date.now(),
            };
            setImages([newImage, ...images]);
            setLoading(false);

        } catch (error) {
            console.error("Upload Error:", error);
            setUploadMessage(`Upload failed: Network or CORS Error. Check S3 Policy.`);
            setLoading(false);
        }
    };
    
    const getImageUrl = (imageName) => {
        return `https://${S3_BUCKET_NAME}.s3.amazonaws.com/${imageName}`;
    };

    // --- Component Rendering ---
    return (
        <div className="min-h-screen bg-gray-900 text-white p-8 font-sans">
            <div className="max-w-4xl mx-auto">
                <header className="text-center mb-12">
                    <h1 className="text-4xl font-extrabold text-blue-400 mb-2">Serverless Image Recognizer</h1>
                    <p className="text-xl text-gray-300">
                        Upload to S3 ({S3_BUCKET_NAME}) → Triggers Lambda
                    </p>
                </header>

                {/* Upload Section */}
                <div className="bg-gray-800 p-8 rounded-xl shadow-lg mb-12 border border-blue-600">
                    <h2 className="text-2xl font-bold mb-4 text-blue-300">1. Upload an Image</h2>
                    <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                        <input 
                            type="file" 
                            onChange={handleFileChange} 
                            accept="image/jpeg, image/png"
                            className="block w-full text-sm text-gray-500
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-full file:border-0
                            file:text-sm file:font-semibold
                            file:bg-blue-50 file:text-blue-700
                            hover:file:bg-blue-100"
                        />
                        <button 
                            onClick={handleUpload}
                            disabled={loading}
                            className={`px-6 py-3 rounded-full text-white font-semibold transition-all duration-300 transform w-full sm:w-auto
                              ${loading 
                                ? 'bg-gray-600 cursor-not-allowed' 
                                : 'bg-blue-600 hover:bg-blue-700 hover:scale-105'
                              }`}
                        >
                            {loading ? 'Processing...' : 'Upload & Trigger Backend'}
                        </button>
                    </div>
                    {uploadMessage && (
                        <p className={`mt-4 text-center text-sm font-medium ${uploadMessage.includes('failed') ? 'text-red-400' : uploadMessage.includes('successful') ? 'text-green-400' : 'text-gray-400'}`}>{uploadMessage}</p>
                    )}
                </div>

                {/* Mock Results Section */}
                <div className="bg-gray-800 p-8 rounded-xl shadow-lg">
                    <h2 className="text-2xl font-bold mb-6 text-blue-300">2. Sample Recognition Results</h2>
                    <p className="text-sm text-yellow-300 mb-4">
                        **NOTE:** These are samples. After a successful upload, check your **DynamoDB** table for the live data!
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {images.map((image) => (
                            <div key={image.imageName} className="relative group overflow-hidden rounded-xl shadow-lg bg-gray-700 hover:shadow-2xl transition duration-300">
                                <img
                                    src={getImageUrl(image.imageName)}
                                    alt={image.imageName}
                                    className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-110"
                                    onError={(e) => {
                                        e.target.onerror = null; 
                                        e.target.src="https://placehold.co/400x300/1F2937/FFFFFF?text=Image+Placeholder"
                                    }}
                                />
                                <div className="p-4">
                                    <h3 className="text-lg font-bold truncate text-gray-100">{image.imageName}</h3>
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {image.labels.map((label, index) => (
                                            <span key={index} className={`px-3 py-1 text-xs font-medium rounded-full ${label.includes('Mock') ? 'bg-yellow-600 text-yellow-100' : label.includes('Processing') ? 'bg-blue-600 text-blue-100' : 'bg-gray-600 text-gray-200'}`}>
                                                {label}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;
```eof
This video explains how to configure CORS on an S3 bucket to prevent errors when uploading files from your React application. [How to solve S3 CORS file error](https://www.youtube.com/watch?v=dRHqGTOI3Ik)
http://googleusercontent.com/youtube_content/45