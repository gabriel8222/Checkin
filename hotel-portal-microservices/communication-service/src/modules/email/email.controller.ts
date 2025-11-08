import { Controller, Post, Body, Get, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { EmailService, EmailData, UserInvitationData } from './email.service';

export class SendEmailDto {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export class UserInvitationDto {
  name: string;
  email: string;
  role: string;
  hotelName: string;
}

@ApiTags('email')
@Controller('email')
export class EmailController {
  private readonly logger = new Logger(EmailController.name);

  constructor(private readonly emailService: EmailService) {}

  @Post('send')
  @ApiOperation({ summary: 'Enviar email genérico' })
  @ApiBody({ type: SendEmailDto })
  @ApiResponse({ status: 200, description: 'Email enviado com sucesso' })
  async sendEmail(@Body() emailData: SendEmailDto) {
    this.logger.log(`Sending email to ${emailData.to}`);
    
    const success = await this.emailService.sendEmail({
      to: emailData.to,
      subject: emailData.subject,
      html: emailData.html,
      text: emailData.text,
    });

    return {
      success,
      message: success ? 'Email enviado com sucesso' : 'Falha ao enviar email',
    };
  }

  @Post('send-user-invitation')
  @ApiOperation({ summary: 'Enviar convite de usuário' })
  @ApiBody({ type: UserInvitationDto })
  @ApiResponse({ status: 200, description: 'Convite enviado com sucesso' })
  async sendUserInvitation(@Body() invitationData: UserInvitationDto) {
    this.logger.log(`Sending user invitation to ${invitationData.email}`);
    
    // Gerar senha temporária e token de ativação
    const tempPassword = this.emailService.generateTempPassword();
    const activationToken = this.emailService.generateActivationToken();
    
    // Construir link de ativação (assumindo que o frontend está em localhost:3001)
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
    const activationLink = `${baseUrl}/auth/activate?token=${activationToken}&email=${encodeURIComponent(invitationData.email)}`;

    const invitationDataWithCredentials: UserInvitationData = {
      ...invitationData,
      tempPassword,
      activationLink,
    };

    const success = await this.emailService.sendUserInvitation(invitationDataWithCredentials);

    return {
      success,
      message: success ? 'Convite enviado com sucesso' : 'Falha ao enviar convite',
      data: success ? {
        tempPassword,
        activationToken,
        activationLink,
      } : null,
    };
  }

  @Post('send-password-reset')
  @ApiOperation({ summary: 'Enviar email de redefinição de senha' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', format: 'email' },
        userName: { type: 'string' },
        resetLink: { type: 'string' },
      },
      required: ['email', 'userName', 'resetLink'],
    },
  })
  @ApiResponse({ status: 200, description: 'Email de redefinição enviado' })
  async sendPasswordReset(@Body() data: { email: string; userName: string; resetLink: string }) {
    this.logger.log(`Sending password reset to ${data.email}`);
    
    const success = await this.emailService.sendPasswordReset(data.email, data.resetLink, data.userName);

    return {
      success,
      message: success ? 'Email de redefinição enviado' : 'Falha ao enviar email',
    };
  }

  @Get('verify')
  @ApiOperation({ summary: 'Verificar conexão do serviço de email' })
  @ApiResponse({ status: 200, description: 'Status da conexão' })
  async verifyConnection() {
    const isConnected = await this.emailService.verifyConnection();
    
    return {
      connected: isConnected,
      message: isConnected ? 'Serviço de email funcionando' : 'Serviço de email indisponível',
    };
  }

  @Post('test')
  @ApiOperation({ summary: 'Enviar email de teste' })
  @ApiBody({ 
    schema: {
      type: 'object',
      properties: {
        to: { type: 'string', format: 'email' },
      },
      required: ['to'],
    },
  })
  @ApiResponse({ status: 200, description: 'Email de teste enviado' })
  async sendTestEmail(@Body() data: { to: string }) {
    this.logger.log(`Sending test email to ${data.to}`);
    
    const testEmailData: EmailData = {
      to: data.to,
      subject: 'Teste - CheckIn Express Email Service',
      html: `
        <h2>✅ Teste do Serviço de Email</h2>
        <p>Este é um email de teste do CheckIn Express.</p>
        <p>Se você recebeu este email, o serviço está funcionando corretamente!</p>
        <p><strong>Data/Hora:</strong> ${new Date().toLocaleString('pt-BR')}</p>
      `,
    };

    const success = await this.emailService.sendEmail(testEmailData);

    return {
      success,
      message: success ? 'Email de teste enviado com sucesso' : 'Falha ao enviar email de teste',
    };
  }
}




