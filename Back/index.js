const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;
const { supabase } = require('./supabase.mjs')
const { signCredential, verifyCredential } = require('./services/credentialService.mjs')

/* const supabase = supabase(); */
const cors = require('cors');
app.use(cors({ origin: 'http://localhost:5173' }));

app.use(express.json());

// POST /credentials, kreiranje i potpisivanje potvrde
app.post('/credentials', async(req, res) => {
    try {
        const {data, error} = await supabase
            .from('results')
            .insert(req.body)
            .select()
            .single()

        if (error) throw error;

        const signedCredential = await signCredential(data);

        await supabase
            .from('results')
            .update({ 
                credential_signature: signedCredential,
                credential_key_id: "sum-demo-2026",
                status: 'active'
            })
            .eq('id', data.id);

        res.status(201).json({
            message: "Result successfully created and signed",
            resultId: data.id,
            credential: signedCredential
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error creating credential",
        });
    }
});

// POST /update
app.post('/update', async (req, res) => {
    try {
        const data = await supabase
            .from('results')
            .update({grade: 2, status: 'revoked', credential_signature: ''})
            .eq('id', '69d89446-2d6b-45f3-9c0f-2a64f4f4a7e4')
        
        res.json({message: data});
    } catch(error) {
        console.log(error);
    }
})

// POST /sign
app.post('/sign', async (req, res) => {
    try {
        const {data, error} = await supabase
            .from('results')
            .select()
            .eq('id', '69d89446-2d6b-45f3-9c0f-2a64f4f4a7e4')
            .single()

        if (error) throw error;

        const signedCredential = await signCredential(data);

        await supabase
            .from('results')
            .update({ 
                credential_signature: signedCredential,
                credential_key_id: "sum-demo-2026",
                status: 'active'
            })
            .eq('id', data.id);

        res.status(201).json({
            message: "Result successfully created and signed",
            resultId: data.id,
            credential: signedCredential
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Error creating credential",
        });
    }
})

// POST credentials/verify za verifikaciju
app.post('/credentials/verify', async (req, res) => {
    try {
        const { credential } = req.body;

        if (!credential) {
            return res.status(400).json({
                valid: false,
                message: 'Credential is required'
            });
        }

        // 1. Provjera digitalnog potpisa
        const payload = await verifyCredential(credential);

        // 2. Dohvaćanje rezultata iz Supabase
        const { data, error } = await supabase
            .from('results')
            .select('*')
            .eq('id', payload.credentialId)
            .single();

        if (error || !data) {
            return res.status(404).json({
                valid: false,
                message: 'Credential not found'
            });
        }

        // 3. Provjera statusa potvrde
        if (data.status !== 'active') {
            return res.status(200).json({
                valid: false,
                status: 'revoked',
                message: 'Credential has been revoked'
            });
        }

        // 4. Provjera podudaranja potpisanih podataka s bazom
        if (
            String(data.student_id) !== String(payload.studentId) ||
            String(data.course_id) !== String(payload.courseId) ||
            String(data.issuer) !== String(payload.issuer) ||
            Number(data.grade) !== Number(payload.grade) ||
            data.passed_at !== payload.examDate
        ) {
            return res.status(200).json({
                valid: false,
                message: 'Credential data does not match database'
            });
        }

        // 5. Sve provjere su uspješne
        return res.status(200).json({
            valid: true,
            status: 'active',
            message: 'Credential is authentic and valid',
            credential: payload
        });

    } catch (error) {
        console.error('Verification error:', error);

        return res.status(400).json({
            valid: false,
            message: 'Invalid credential or signature'
        });
    }
});

// GET /, dobivanje svih podataka
app.get('/', async (req, res) => {
    const {data, error} = await supabase 
        .from('results')
        .select('id, universities ( id, name ), user (id, full_name, role), courses (id, name, ects), grade, issued_at, passed_at, status, credential_signature')

    if(error) {
        console.log(error);
    }
    
    res.json({data: data});
})

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
