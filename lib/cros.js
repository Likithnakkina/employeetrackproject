export async function cros(req, res){
const allowedOrigins = [
"http://localhost:3001",
];

const origin = req.headers.origin;
if (allowedOrigins.includes(origin)) {
 res.setHeader("Access-Control-Allow-Origin", origin);
}

//res.setHeader("Access-Control-Allow-Credentials");
 // res.setHeader("Access-Control-Allow-Origin", "*") // e line chat gpt ichindhi sir
res.setHeader("Access-Control-Allow-Methods","GET,POST,OPTIONS,PUT,DELETE");
res.setHeader("Access-Control-Allow-Headers","Content-Type");

// Preflight check

if (req.method === "OPTIONS") {
 res.status(200).end(); // important
 return true; // stop further processing
}
return false; // continue with actual API logic
}