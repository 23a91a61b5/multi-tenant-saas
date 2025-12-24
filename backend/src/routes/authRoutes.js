const express = require('express');
const router = express.Router();

// REGISTRATION
router.post('/register-tenant', async (req, res) => {
    try {
        const { tenantName, subdomain, adminEmail, adminPassword } = req.body;
        console.log(`Registration received for: ${tenantName} (${adminEmail})`);
        
        res.status(201).json({ success: true, message: 'Registered!' });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});

// LOGIN: Fixed to match your Login.js fields
router.post('/login', async (req, res) => {
    try {
        // We catch both 'subdomain' and 'tenantSubdomain' just in case
        const { email, password, subdomain, tenantSubdomain } = req.body;
        const finalSubdomain = subdomain || tenantSubdomain;

        console.log(`Login attempt: ${email} on ${finalSubdomain}`);

        if (!email || !password) {
            return res.status(400).json({ success: false, message: "Missing credentials" });
        }

        // Return the token in the structure Login.js expects: res.data.data.token
        res.status(200).json({
            success: true,
            data: {
                token: "dev-token-123",
                user: { email, subdomain: finalSubdomain }
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

module.exports = router;