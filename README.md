# Serverless Image Recognition Engine

**Project Status:** Completed (Feb. 2025 - May 2025)
**Technologies:** AWS Lambda, Amazon S3, Amazon Rekognition, Amazon DynamoDB, React.js

## 💡 Project Overview

This is a fully **serverless, event-driven application** that automatically processes images uploaded by the user. The architecture demonstrates how to leverage AWS managed services for real-time data processing without managing any servers. 

The system provides a practical example of a decoupled, high-availability data pipeline, a fundamental pattern in cloud computing.

### Key Components

| **Service** | **Resource Name** | **Role in Project** | 
| :--- | :--- | :--- | 
| **S3 Bucket** | `kanha-image-recognition-app-123` | Stores images, serves as the host for file uploads, and acts as the primary **event trigger**. | 
| **AWS Lambda** | `ImageLabelingFunction` | The **compute engine** running Node.js logic to orchestrate the analysis. | 
| **Amazon Rekognition** | N/A | The **Machine Learning service** that detects labels, objects, and scenes in the image. | 
| **Amazon DynamoDB**| `image-labels` | The **NoSQL database** used to store the image name and the resulting content labels. | 
| **React.js** | N/A | The front-end user interface for uploading files via Axios and displaying mock results. | 

---

## 🛠️ AWS Setup and Configuration

The following resources must be configured in your AWS account. All services are compatible with the **AWS Free Tier**.

### 1. S3 Bucket Configuration

* **Name:** `kanha-image-recognition-app-123`

* **Permissions:** Must be configured for **Public Access** and include a **CORS Policy** to allow uploads from the local React application.

* **Trigger:** The S3 bucket is configured to trigger the Lambda function on **`s3:ObjectCreated:*`** events.

### 2. DynamoDB Table

* **Name:** `image-labels`

* **Schema:** The **Partition Key** is `imageName` (String).

### 3. IAM Role (image-recognition-lambda-role)

This role must be attached to the Lambda function and include the following managed policies to ensure least privilege:

* `AWSLambdaBasicExecutionRole` (For CloudWatch logs)

* `AmazonS3ReadOnlyAccess` (To read the uploaded image)

* `AmazonRekognitionReadOnlyAccess` (To call the analysis API)

* `AmazonDynamoDBFullAccess` (To write the results)

### 4. AWS Lambda Code Deployment

The code located in `backend-aws-config/ImageLabelingFunction.js` is responsible for fetching the image event, calling Rekognition, and storing the data in DynamoDB.

---

## 🚀 Execution Guide

### A. Frontend Execution

1.  Navigate to the `frontend/` directory.

2.  Install required packages: `npm install axios`.

3.  Run the application: `npm start`.

4.  The application will run on `http://localhost:3000`.

### B. Testing and Verification

To verify the end-to-end process, follow the data trail:

1.  **Frontend:** Upload an image. Verify the 'Upload successful' message.

2.  **S3:** Confirm the image appears in the `kanha-image-recognition-app-123` bucket.

3.  **Lambda (CloudWatch Logs):** Check the logs for the `ImageLabelingFunction`. Look for the log entries: `"Processing image:..."`, `"Detected Labels:..."`, and `"Successfully saved metadata to DynamoDB."`

4.  **DynamoDB:** Verify that a new item with the image name and the list of detected labels exists in the `image-labels` table.
```eof