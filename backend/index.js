const express = require('express');
const AWS = require('aws-sdk');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({limit: '50mb'}));

const region = process.env.AWS_REGION;
const bucket = process.env.S3_BUCKET;
if (!region || !bucket) {
  console.warn('Set AWS_REGION and S3_BUCKET in environment');
}

AWS.config.update({region});
const s3 = new AWS.S3();

app.get('/', (req, res) => res.json({ok: true}));

// Request a presigned PUT URL to upload ciphertext
app.post('/presign-upload', async (req, res) => {
  try {
    const {key, contentType} = req.body;
    if (!key) return res.status(400).json({error: 'missing key'});
    const params = {
      Bucket: bucket,
      Key: key,
      ContentType: contentType || 'application/octet-stream',
      Expires: 60 * 5 // 5 minutes
    };
    const url = s3.getSignedUrl('putObject', params);
    res.json({url});
  } catch (err) {
    console.error(err);
    res.status(500).json({error: 'server error'});
  }
});

// Request a presigned GET URL to download ciphertext
app.post('/presign-download', async (req, res) => {
  try {
    const {key} = req.body;
    if (!key) return res.status(400).json({error: 'missing key'});
    const params = {Bucket: bucket, Key: key, Expires: 60 * 2};
    const url = s3.getSignedUrl('getObject', params);
    res.json({url});
  } catch (err) {
    console.error(err);
    res.status(500).json({error: 'server error'});
  }
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Backend listening on ${port}`));
