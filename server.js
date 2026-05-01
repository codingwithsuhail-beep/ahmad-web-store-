const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'client')));
app.use('/templates', express.static(path.join(__dirname, 'public/templates')));

const DATA_FILE = path.join(__dirname, 'data/templates.json');

// Helper to read templates
const getTemplates = () => {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return [];
    }
};

// Helper to save templates
const saveTemplates = (templates) => {
    fs.writeFileSync(DATA_FILE, JSON.stringify(templates, null, 2));
};

// API: Get all templates
app.get('/api/templates', (req, res) => {
    res.json(getTemplates());
});

// API: Get single template
app.get('/api/templates/:id', (req, res) => {
    const templates = getTemplates();
    const template = templates.find(t => t.id === req.params.id);
    if (template) res.json(template);
    else res.status(404).json({ error: 'Template not found' });
});

// API: Add template (Admin only - simplified for now)
app.post('/api/templates', (req, res) => {
    const templates = getTemplates();
    const newTemplate = req.body;
    if (!newTemplate.id) {
        newTemplate.id = newTemplate.title.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
    }
    templates.push(newTemplate);
    saveTemplates(templates);
    res.status(201).json(newTemplate);
});

// Admin Route
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/admin/index.html'));
});

// Pretty URLs for Store
app.get('/preview/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/preview.html'));
});

app.get('/product/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/product.html'));
});

// Fallback to index.html
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
});
