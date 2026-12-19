const Contact_URL = `${BASE_URL}api/contactinfo/`;

const contactaddress = document.getElementById('contact-address');
const contactemail = document.getElementById('contact-email');
const contactphone = document.getElementById('contact-phone');  

async function fetchContactInfo() {
    try {
        const response = await fetch(Contact_URL,{
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        contactaddress.textContent = data.address;
        contactemail.textContent = data.email;
        contactphone.textContent = data.phone;
    } catch (error) {
        contactaddress.textContent = 'Error loading address';
        contactemail.textContent = 'Error loading email';
        contactphone.textContent = 'Error loading phone';
       
    }
}

fetchContactInfo();



// post form data to the backend
const contactForm = document.getElementById('contact-form');
const contactMessage = document.getElementById('contact-message');

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const subject = document.getElementById('subject').value;
        const message = document.getElementById('message').value;

        try {
            const response = await fetch(Contact_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ name, email, subject, message }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            contactForm.reset();
            contactMessage.textContent = data.message;
            contactMessage.style.color = 'green';

            setTimeout(() => {
                contactMessage.textContent = '';
            }, 10000);
        } catch (error) {
    
            contactMessage.textContent = 'Failed to send message. Please try again.';
            contactMessage.style.color = 'red';
        }
    });
}