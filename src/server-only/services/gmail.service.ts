import 'server-only'
import { gmail_v1, google } from 'googleapis';
import { IEmailDTO } from '../models/email.dto';
import { GoogleAuth } from 'google-auth-library';

class GmailService {

  gmail: gmail_v1.Gmail;
  user = 'hi@paulaxi.co';

  constructor() {

    const keyFile = JSON.parse(process.env.GOOGLE_KEY || '{}')

    const auth = new GoogleAuth({
      credentials: keyFile,
      scopes: ['https://www.googleapis.com/auth/gmail.send'],
      clientOptions: {
        subject: this.user
      }
    })

    this.gmail = google.gmail({
      version: 'v1',
      auth
    })


  }


  makeEmail(to: string, from: string, replyTo: string, subject: string, message: string) {
    const str = [
      `To: ${to}`,
      `From: ${from}`,
      `Reply-To: ${replyTo}`,
      `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
      `MIME-Version: 1.0`,
      `Content-Type: text/plain; charset="UTF-8"`,
      `Content-Transfer-Encoding: base64`,
      ``,
      Buffer.from(message).toString('base64').replace(/.{76}/g, '$&\r\n'),
    ].join('\r\n');

    // Gmail API expects base64url encoded string:
    const encodedMessage = Buffer.from(str)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');

    return encodedMessage;
  }

  async sendEmail({ email, message, name }: IEmailDTO) {

    try {

      await this.gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: this.makeEmail(this.user, this.user, email, 'Message from your portfolio', `${message}\n\nFrom: ${name} <${email}>`)
        }
      });
    } catch(err) {
      // only the message: the full error can carry credentials
      console.error('Contact email failed:', err instanceof Error ? err.message : 'unknown error')
      throw new Error("Error while sending the email")
    }

  }
}

export const gmailService = new GmailService();
