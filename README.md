# MHM Project Tracker

Professional video production workflow management system with cross-device authentication and real-time collaboration.

## Features

- **Cross-device Authentication**: Netlify Identity for secure, seamless login across any device
- **Real-time Auto-sync**: Automatic saving and syncing between users and devices
- **User-specific Data**: Each user gets their own data storage for cross-device access
- **Kanban Workflow**: Visual project management across 6 stages
- **Creative Brief Management**: Streamlined creative brief input with dedicated fields
- **User Assignment Display**: Clear visibility of who is assigned to each project
- **Admin Panel**: User management and system configuration
- **Data Export/Import**: JSON-based data portability
- **Responsive Design**: Works on desktop, tablet, and mobile

## Netlify Identity Setup

1. Deploy to Netlify using the button below or manually:
   [![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start/deploy?repository=https://github.com/your-repo/mhm-project-tracker)

2. Once deployed, go to your Netlify site dashboard
3. Navigate to **Site Settings > Identity**
4. Click **Enable Identity**
5. Under **Registration**, choose **Invite only** (recommended for security)
6. Under **External providers**, optionally enable Google, GitHub, etc.

## User Management Workflow

### For Administrators:
1. Users can click "Request Access" on the login page
2. Access requests appear in the Admin Panel
3. Review requests and send invitations through Netlify dashboard
4. Assign roles (admin/editor) when sending invitations

### For New Users:
1. Click "Request Access" on the login page
2. Enter email address to request access
3. Wait for administrator approval and invitation email
4. Check email and accept invitation to create account
5. Login with created credentials

## Technical Details

- **Framework**: Vanilla JavaScript with localStorage
- **Authentication**: Netlify Identity for secure cross-device login
- **Styling**: Modern CSS with animations and responsive design
- **Data Storage**: Browser localStorage with user-specific and automatic backup
- **Auto-sync**: Updates sync every 15 seconds between users
- **Auto-save**: Real-time saving with 2-second debounce

## Deployment

This is a static web application designed for deployment on Netlify:

1. **Deploy to Netlify**
   - Use the button above or manually deploy
   - Connect to your GitHub repository

2. **Enable Netlify Identity**
   - In your Netlify dashboard, enable Identity service
   - Configure registration preferences (open or invite-only)

3. **Custom Domain (Optional)**
   - Add a custom domain in the Netlify settings
   - Netlify will handle SSL automatically

4. **Local Development**
   - Clone the repository
   - Open index.html in your browser
   - For Identity to work locally:
     - Use Netlify Dev: `netlify dev`
     - Or add `netlify-identity-widget.js` with your site URL

## Identity Roles and Permissions

You can manage user roles through the Netlify Identity interface:

- **admin**: Full access to all features and settings
- **editor**: Can create and edit projects

To add roles to users:
1. Go to Netlify dashboard > Identity
2. Select a user
3. Click "Edit" under Roles
4. Add "admin" or "editor" role

---

Built for MHM Productions - Professional Video Production Workflow Management