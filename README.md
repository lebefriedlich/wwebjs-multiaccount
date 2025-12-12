# WhatsApp Backend API

A multi-account WhatsApp messaging backend service built with Node.js, Express, and whatsapp-web.js. This service allows you to manage multiple WhatsApp accounts and send messages programmatically through a REST API.

## Features

- 🔐 **API Key Authentication** - Secure your API with custom API key
- 📱 **Multi-Account Support** - Manage multiple WhatsApp accounts simultaneously
- 🔄 **Role-Based Management** - Assign roles to different WhatsApp accounts
- 📨 **Send Messages** - Send messages through any registered WhatsApp account
- 💾 **SQLite Database** - Store phone numbers and roles using Prisma ORM
- 🔒 **Session Persistence** - Automatic session management with LocalAuth

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Google Chrome/Chromium (for whatsapp-web.js)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd whatsapp-backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   API_KEY=your-secret-api-key
   ```

4. **Set up the database**
   ```bash
   npx prisma migrate dev
   npx prisma generate
   ```

5. **Start the server**
   ```bash
   npm start
   ```

The server will run on `http://localhost:3000`

## Database Schema

```prisma
model PhoneRole {
  id       Int     @id @default(autoincrement())
  phone    String  @unique
  role     String  @unique
  isActive Boolean @default(false)
}
```

## API Endpoints

All requests must include the `x-api-key` header with your API key.

### 1. Register Phone Number

Register a new WhatsApp account with a specific role.

**Endpoint:** `POST /api/register-phone`

**Headers:**
```
x-api-key: your-secret-api-key
Content-Type: application/json
```

**Request Body:**
```json
{
  "phone": "628123456789",
  "role": "customer-service"
}
```

**Response:**
```json
{
  "status": "Waiting for scan...",
  "phone": "628123456789",
  "qrCode": "data:image/png;base64,..."
}
```

**Notes:**
- The phone number will be automatically formatted (removes spaces, hyphens, plus signs)
- Local format (08xx) will be converted to international format (628xx)
- Scan the QR code with WhatsApp to authenticate
- The account will be automatically marked as active after successful authentication

### 2. Send Message

Send a message using a registered WhatsApp account identified by role.

**Endpoint:** `POST /api/send-message`

**Headers:**
```
x-api-key: your-secret-api-key
Content-Type: application/json
```

**Request Body:**
```json
{
  "phone": "628987654321",
  "message": "Hello! This is a test message.",
  "role": "customer-service"
}
```

**Response:**
```json
{
  "status": "Message sent successfully"
}
```

**Notes:**
- The `role` parameter identifies which WhatsApp account to use as the sender
- The sender account must be authenticated (QR code scanned)
- Phone numbers are automatically formatted

## Phone Number Formatting

The API automatically handles various phone number formats:

- **Removes:** spaces, hyphens, plus signs
- **Converts:** local format (08xx) to international (628xx)
- **Adds:** @c.us suffix for WhatsApp IDs

Examples:
- `0812-3456-7890` → `628123456789@c.us`
- `+62 812 3456 7890` → `628123456789@c.us`
- `628123456789` → `628123456789@c.us`

## Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `400` - Bad Request (missing parameters, phone already registered)
- `403` - Forbidden (invalid API key)
- `404` - Not Found (sender role not found)
- `500` - Internal Server Error (authentication issues, failed to send message)

## Project Structure

```
whatsapp-backend/
├── app.js                      # Main application entry point
├── package.json                # Project dependencies
├── .env                        # Environment variables (not in repo)
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── migrations/            # Database migrations
├── controllers/
│   └── messageController.js   # Request handlers
├── routes/
│   └── messageRoutes.js       # API routes
├── services/
│   └── whatsappService.js     # WhatsApp client management
├── utils/
│   └── prismaClient.js        # Prisma database client
└── generated/
    └── prisma/                # Generated Prisma client
```

## Technologies Used

- **Express.js** - Web framework
- **whatsapp-web.js** - WhatsApp Web API wrapper
- **Prisma** - Modern ORM for Node.js
- **SQLite** - Lightweight database
- **QRCode** - QR code generation
- **dotenv** - Environment variable management

## Development

### Running in Development Mode

```bash
npm start
```

### Database Commands

```bash
# Create a new migration
npx prisma migrate dev --name migration_name

# Reset database
npx prisma migrate reset
```

## Security Considerations

1. **API Key Protection**: Never commit your `.env` file. Keep your API key secure.
2. **HTTPS**: Use HTTPS in production to protect API keys in transit.
3. **Rate Limiting**: Consider implementing rate limiting to prevent abuse.
4. **Input Validation**: The API performs basic validation, but consider adding more robust checks for production.

## Limitations

- WhatsApp Web limitations apply (e.g., cannot send messages to users who haven't saved your number)
- Requires Chrome/Chromium to be installed
- Session may require re-authentication if inactive for extended periods
- WhatsApp may ban accounts that violate their terms of service

## Troubleshooting

### QR Code Not Generated
- Ensure Chrome/Chromium is installed
- Check if the phone number is already registered
- Restart the server

### Message Not Sending
- Verify the sender account is authenticated (check `isActive` status in database)
- Ensure the phone number format is correct
- Check if the recipient has you in their contacts (WhatsApp requirement)

### Session Lost
- Sessions are stored in `.wwebjs_auth` folder
- If sessions are lost, you'll need to re-scan the QR code
- Ensure the folder is not deleted between restarts

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

ISC

## Author

Your Name

## Support

For issues and questions, please open an issue on GitHub.

---

**Note:** This project uses WhatsApp Web, which is subject to WhatsApp's terms of service. Use responsibly and ensure compliance with WhatsApp's policies.
