const https = require('https');
const fs = require('fs');
const express = require('express');

const app = express();

// ------------------- HTTPS Server Options -------------------
const options = {
  // Server's private key
  key: fs.readFileSync('mtls-certs/server.key'),
  
  // Server's certificate chain (server.crt + intermediateCA.pem)
  cert: fs.readFileSync('mtls-certs/server-chain.crt'),
  
  // The CA bundle to trust for verifying client certificates
  ca: fs.readFileSync('mtls-certs/ca-bundle.pem'),
  
  // Request a certificate from the client. This is essential for mTLS.
  requestCert: true,
  
  // Reject connections from clients who do not provide a valid certificate.
  // The certificate must be signed by one of the CAs in the `ca` bundle.
  rejectUnauthorized: true 
};

// Middleware to check if the client is authorized
app.use((req, res, next) => {
  if (!req.client.authorized) {
    console.log('Client not authorized!');
    return res.status(401).send('Invalid client certificate');
  }
  next();
});

app.get('/', (req, res) => {
  // Access client certificate details
  const clientCert = req.socket.getPeerCertificate();
  
  console.log('Client connected with certificate:', clientCert.subject.CN);
  
  res.send(`Hello ${clientCert.subject.CN}, your certificate is valid!`);
});

const server = https.createServer(options, app);

const PORT = 8443;
server.listen(PORT, () => {
  console.log(`mTLS server listening on https://localhost:${PORT}`);
});