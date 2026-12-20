
import logging
from email.utils import parseaddr

from django.conf import settings
from django.core.mail.backends.base import BaseEmailBackend

from sib_api_v3_sdk import (
    Configuration,
    ApiClient,
    TransactionalEmailsApi,
    SendSmtpEmail,
)

logger = logging.getLogger(__name__)


class EmailBackend(BaseEmailBackend):

    def send_messages(self, email_messages):

        if not email_messages:
            return 0

        sent_count = 0

        configuration = Configuration()
        configuration.api_key['api-key'] = settings.BREVO_API_KEY

        api_client = ApiClient(configuration)
        api_instance = TransactionalEmailsApi(api_client)

        for message in email_messages:
            try:
                to = [
                    {"email": parseaddr(email)[1]}
                    for email in message.to
                ]

                if not to or any(not recipient["email"] for recipient in to):
                    raise ValueError("Invalid recipient email address")

                html_content = None
                text_content = message.body

                for content, mimetype in getattr(message, 'alternatives', []):
                    if mimetype == 'text/html':
                        html_content = content

                if message.content_subtype == 'html':
                    html_content = message.body
                    text_content = None

                email_data = SendSmtpEmail(
                    sender={
                        "name": "ShopZone",
                        "email": settings.BREVO_SENDER_EMAIL,
                    },
                    to=to,
                    subject=message.subject,
                    html_content=html_content,
                    text_content=text_content,
                )

                api_instance.send_transac_email(email_data)
                sent_count += 1

            except Exception:
                logger.exception("Brevo email sending failed")

                if not self.fail_silently:
                    raise

        return sent_count
