import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { createHash, randomBytes } from 'crypto';

export interface EmailData {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export interface UserInvitationData {
  name: string;
  email: string;
  role: string;
  tempPassword: string;
  activationLink: string;
  hotelName: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.initializeTransporter();
  }

  private initializeTransporter() {
    const emailConfig = {
      host: this.configService.get('EMAIL_HOST') || 'smtp.gmail.com',
      port: parseInt(this.configService.get('EMAIL_PORT') || '587'),
      secure: false, // true para 465, false para outras portas
      auth: {
        user: this.configService.get('EMAIL_USER'),
        pass: this.configService.get('EMAIL_PASS'), // App Password do Gmail
      },
    };

    this.transporter = nodemailer.createTransport(emailConfig);
    
    this.logger.log(`Email service initialized with host: ${emailConfig.host}`);
  }

  async sendEmail(emailData: EmailData): Promise<boolean> {
    try {
      const mailOptions = {
        from: {
          name: 'CheckIn Express',
          address: this.configService.get('EMAIL_USER') || 'noreply@checkinexpress.com'
        },
        to: emailData.to,
        subject: emailData.subject,
        html: emailData.html,
        text: emailData.text || this.stripHtml(emailData.html),
      };

      const result = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent successfully to ${emailData.to}: ${result.messageId}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send email to ${emailData.to}:`, error);
      return false;
    }
  }

  async sendUserInvitation(data: UserInvitationData): Promise<boolean> {
    const html = this.generateUserInvitationTemplate(data);
    
    return this.sendEmail({
      to: data.email,
      subject: `Bem-vindo ao CheckIn Express - ${data.hotelName}`,
      html,
    });
  }

  async sendPasswordReset(email: string, resetLink: string, userName: string): Promise<boolean> {
    const html = this.generatePasswordResetTemplate(userName, resetLink);
    
    return this.sendEmail({
      to: email,
      subject: 'Redefinição de Senha - CheckIn Express',
      html,
    });
  }

  generateTempPassword(): string {
    // Gerar senha temporária de 8 caracteres com letras e números
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  generateActivationToken(): string {
    return randomBytes(32).toString('hex');
  }

  private generateUserInvitationTemplate(data: UserInvitationData): string {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Bem-vindo ao CheckIn Express</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ff6b35, #f7931e); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .credentials { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ff6b35; }
        .button { display: inline-block; background: #ff6b35; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        .warning { background: #fff3cd; border: 1px solid #ffeaa7; color: #856404; padding: 15px; border-radius: 6px; margin: 20px 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🏨 CheckIn Express</h1>
          <h2>Bem-vindo(a) ao ${data.hotelName}!</h2>
        </div>
        
        <div class="content">
          <p>Olá <strong>${data.name}</strong>,</p>
          
          <p>Você foi convidado(a) para fazer parte da equipe do <strong>${data.hotelName}</strong> como <strong>${this.getRoleText(data.role)}</strong>.</p>
          
          <div class="credentials">
            <h3>📧 Suas Credenciais Temporárias:</h3>
            <p><strong>E-mail:</strong> ${data.email}</p>
            <p><strong>Senha Temporária:</strong> <code style="background: #f0f0f0; padding: 4px 8px; border-radius: 4px; font-family: monospace;">${data.tempPassword}</code></p>
          </div>
          
          <div class="warning">
            <strong>⚠️ Importante:</strong> Esta é uma senha temporária. Você deve alterá-la no seu primeiro acesso por segurança.
          </div>
          
          <p>Para ativar sua conta e definir uma nova senha, clique no botão abaixo:</p>
          
          <div style="text-align: center;">
            <a href="${data.activationLink}" class="button">🔐 Ativar Conta e Definir Senha</a>
          </div>
          
          <p>Se o botão não funcionar, copie e cole este link no seu navegador:</p>
          <p style="word-break: break-all; background: #f0f0f0; padding: 10px; border-radius: 4px; font-family: monospace; font-size: 12px;">${data.activationLink}</p>
          
          <p>Após ativar sua conta, você poderá acessar o portal administrativo e começar a trabalhar imediatamente.</p>
          
          <p>Se você tiver alguma dúvida, entre em contato com o administrador do sistema.</p>
          
          <p>Atenciosamente,<br>Equipe CheckIn Express</p>
        </div>
        
        <div class="footer">
          <p>Este é um e-mail automático, não responda a esta mensagem.</p>
          <p>© 2024 CheckIn Express. Todos os direitos reservados.</p>
        </div>
      </div>
    </body>
    </html>
    `;
  }

  private generatePasswordResetTemplate(userName: string, resetLink: string): string {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Redefinição de Senha - CheckIn Express</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #ff6b35, #f7931e); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #ff6b35; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔐 CheckIn Express</h1>
          <h2>Redefinição de Senha</h2>
        </div>
        
        <div class="content">
          <p>Olá <strong>${userName}</strong>,</p>
          
          <p>Recebemos uma solicitação para redefinir a senha da sua conta no CheckIn Express.</p>
          
          <p>Para criar uma nova senha, clique no botão abaixo:</p>
          
          <div style="text-align: center;">
            <a href="${resetLink}" class="button">🔑 Redefinir Senha</a>
          </div>
          
          <p>Se você não solicitou esta redefinição, ignore este e-mail.</p>
          
          <p>Este link expira em 1 hora por segurança.</p>
          
          <p>Atenciosamente,<br>Equipe CheckIn Express</p>
        </div>
        
        <div class="footer">
          <p>Este é um e-mail automático, não responda a esta mensagem.</p>
        </div>
      </div>
    </body>
    </html>
    `;
  }

  private getRoleText(role: string): string {
    const roles: Record<string, string> = {
      admin: 'Administrador',
      manager: 'Gerente',
      receptionist: 'Recepcionista',
      housekeeping: 'Funcionário da Limpeza',
      maintenance: 'Técnico de Manutenção',
    };
    return roles[role] || role;
  }

  private stripHtml(html: string): string {
    return html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  async verifyConnection(): Promise<boolean> {
    try {
      await this.transporter.verify();
      this.logger.log('Email service connection verified successfully');
      return true;
    } catch (error) {
      this.logger.error('Email service connection failed:', error);
      return false;
    }
  }
}
