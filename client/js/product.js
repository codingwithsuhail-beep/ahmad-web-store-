document.addEventListener('DOMContentLoaded', async () => {
    // 1. Get template ID from URL path /product/:id
    const pathParts = window.location.pathname.split('/').filter(p => p);
    const templateId = pathParts[pathParts.length - 1];

    // Fetch template data from API
    let template;
    try {
        const res = await fetch(`/api/templates/${templateId}`);
        if (!res.ok) throw new Error('Not found');
        template = await res.json();
    } catch (e) {
        document.getElementById('product-title').textContent = 'Template Not Found';
        document.getElementById('product-desc').textContent = 'This template does not exist in our catalog.';
        return;
    }

    const priceStr = '₹' + template.price;

    // Populate UI
    document.getElementById('product-title').textContent = template.title;
    document.getElementById('product-desc').textContent = template.description;
    document.getElementById('product-price').textContent = priceStr;
    document.getElementById('summary-price').textContent = priceStr;
    document.getElementById('final-price').textContent = priceStr;
    document.getElementById('summary-title').textContent = template.title;
    document.getElementById('product-tag').textContent = template.category;
    document.title = template.title + ' - Ahmad Web Store';

    if (document.getElementById('product-iframe')) {
        const previewIframe = document.getElementById('product-iframe');
        const previewContainer = previewIframe.closest('.preview-container');
        previewContainer.classList.add('loading');

        // Use live previewUrl if available, else local template folder
        previewIframe.src = (template.previewUrl && template.previewUrl !== '#')
            ? template.previewUrl
            : `/templates/${template.id}/index.html`;

        previewIframe.onload = () => {
            previewContainer.classList.remove('loading');
        };
    }

    // 2. Smooth Scroll for "Buy Template" button
    document.querySelector('.navbar .btn-primary').addEventListener('click', (e) => {
        e.preventDefault();
        document.querySelector('#order-section').scrollIntoView({ behavior: 'smooth' });
    });

    // 3. Razorpay Native Checkout Flow
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', async (e) => {
            e.preventDefault();

            // Basic validation
            const nameField = document.getElementById('senderName');
            const partnerField = document.getElementById('partnerName');

            if (!nameField.value || !partnerField.value) {
                alert("Please fill your name and receiver's name.");
                return;
            }

            const originalText = checkoutBtn.innerHTML;
            checkoutBtn.innerHTML = '<i class="ph ph-spinner-gap"></i> Processing...';
            checkoutBtn.style.opacity = '0.8';

            let numericPrice = template.price === 'FREE' ? 0 : parseInt(template.price.replace('₹', ''));
            
            if(numericPrice === 0) {
               // Bypass Razorpay for FREE templates
               window.location.href = `success.html?id=${templateId}`;
               return;
            }

            try {
                // Step 1: Call Backend to create Order
                const res = await fetch('/api/create-order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        amount: numericPrice,
                        templateId: templateId
                    })
                });

                const order = await res.json();

                if(!order || order.error) {
                    throw new Error("Target server denied request or backend logic failed.");
                }

                // Step 2: Open Razorpay Popup
                const options = {
                    key: 'rzp_test_Sd6xcRjzaJijly', // Real Test Key
                    amount: order.amount,
                    currency: "INR",
                    name: "Ahmad Web Store",
                    description: `Payment for ${template.title}`,
                    order_id: order.id,
                    handler: async function (response) {
                        try {
                            checkoutBtn.innerHTML = '<i class="ph-fill ph-check-circle"></i> Verifying...';
                            checkoutBtn.style.background = '#25D366';
                            checkoutBtn.style.color = '#fff';

                            // Step 3: Verify Signature via Backend
                            const verifyRes = await fetch('/api/verify-payment', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                    razorpay_order_id: response.razorpay_order_id,
                                    razorpay_payment_id: response.razorpay_payment_id,
                                    razorpay_signature: response.razorpay_signature
                                })
                            });

                            const verification = await verifyRes.json();

                            if (verification.status === 'success') {
                                // Redirect to Success page!
                                window.location.href = `success.html?id=${templateId}&payment=${response.razorpay_payment_id}`;
                            } else {
                                alert('Payment verification failed!');
                                checkoutBtn.innerHTML = originalText;
                                checkoutBtn.style.background = '';
                                checkoutBtn.style.opacity = '1';
                            }
                        } catch(err) {
                            console.error(err);
                            alert('An error occurred during verification');
                        }
                    },
                    prefill: {
                        name: nameField.value,
                        email: "test@example.com",
                        contact: "9999999999"
                    },
                    theme: {
                        color: "#9333EA" // Matches the website dark theme accent
                    }
                };

                const rzp1 = new Razorpay(options);
                
                rzp1.on('payment.failed', function (response){
                    alert("Payment Failed. Reason: " + response.error.description);
                    checkoutBtn.innerHTML = originalText;
                    checkoutBtn.style.opacity = '1';
                });

                rzp1.open();

            } catch(e) {
                console.error("Backend Error / Offline", e);
                checkoutBtn.innerHTML = originalText;
                checkoutBtn.style.opacity = '1';
                
                // Fallback gracefully
                const confirmFallback = confirm('Our automated payment securely is currently under maintenance. Would you like to complete this purchase securely via WhatsApp?');
                if(confirmFallback) {
                    const fallbackMsg = `Hello! I would like to purchase the ${template.title} template for ${template.price}. The payment gateway seems to be down.`;
                    window.location.href = `https://wa.me/919999999999?text=${encodeURIComponent(fallbackMsg)}`;
                }
            }
        });
    }

    // 4. Live Preview button - opens actual preview URL
    const livePreviewBtn = document.getElementById('live-preview-btn');
    if (livePreviewBtn) {
        livePreviewBtn.addEventListener('click', () => {
            if (template.previewUrl) {
                window.open(`/preview/${templateId}`, '_blank');
            } else {
                alert("Live preview coming soon for: " + template.title);
            }
        });
    }
    
    // 5. WhatsApp Order Integration
    const waBtn = document.getElementById('whatsapp-order-btn');
    if (waBtn) {
        waBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const nameField = document.getElementById('senderName');
            const partnerField = document.getElementById('partnerName');
            
            if (!nameField.value || !partnerField.value) {
                alert("Please fill your name and receiver's name to order via WhatsApp.");
                return;
            }
            
            const message = document.getElementById('personalMessage').value || '(No custom message)';
            let fileNotice = uploadedFiles.length > 0 ? `\n\nAttachments: I have ${uploadedFiles.length} photo(s) prepared to send you here!` : '';
            const text = `Hi Ahmad! I want to order the "${template.title}" template.\n\nFrom: ${nameField.value}\nTo: ${partnerField.value}\nMessage: ${message}${fileNotice}`;
            
            const waUrl = `https://wa.me/918088271964?text=${encodeURIComponent(text)}`;
            window.open(waUrl, '_blank');
        });
    }

    // 6. File Upload Interaction
    const dropZone = document.getElementById('drop-zone');
    const fileUpload = document.getElementById('file-upload');
    const uploadText = document.getElementById('upload-text');
    const uploadSubtext = document.getElementById('upload-subtext');
    const uploadIcon = document.getElementById('upload-icon');
    let uploadedFiles = [];

    if (dropZone && fileUpload) {
        dropZone.addEventListener('click', () => {
            fileUpload.click();
        });

        const handleFiles = (files) => {
            uploadedFiles = Array.from(files).filter(f => f.type === 'image/jpeg' || f.type === 'image/png');
            let overSize = uploadedFiles.some(f => f.size > 5 * 1024 * 1024);
            
            if(overSize) {
                alert('One or more files exceed the 5MB limit. Please choose smaller images.');
                uploadedFiles = [];
                fileUpload.value = '';
                return;
            }

            if (uploadedFiles.length > 0) {
                uploadIcon.className = 'ph-fill ph-check-circle gradient-text';
                uploadText.innerText = `${uploadedFiles.length} photo(s) selected`;
                uploadSubtext.innerText = "Ready to be attached in our chat";
                dropZone.style.borderColor = 'rgba(37, 211, 102, 0.5)';
            } else {
                uploadIcon.className = 'ph ph-upload-simple gradient-text';
                uploadText.innerText = 'Click here to upload';
                uploadSubtext.innerText = 'JPG or PNG, max 5MB/each';
                dropZone.style.borderColor = 'rgba(255,255,255,0.2)';
            }
        };

        fileUpload.addEventListener('change', (e) => {
            handleFiles(e.target.files);
        });

        dropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            dropZone.style.backgroundColor = 'rgba(255,255,255,0.05)';
        });
        dropZone.addEventListener('dragleave', () => {
            dropZone.style.backgroundColor = 'transparent';
        });
        dropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            dropZone.style.backgroundColor = 'transparent';
            if (e.dataTransfer.files) {
                fileUpload.files = e.dataTransfer.files;
                handleFiles(e.dataTransfer.files);
            }
        });
    }
});
