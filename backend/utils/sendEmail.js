import nodemailer from 'nodemailer'
import dotenv from 'dotenv'
dotenv.config();

export const sendEmail = async({to, subject, html}) => {
    try {
        const transporter = nodemailer.createTransport({
            service:"gmail",
            auth:{
                user:process.env.EMAIL_USER,
                pass:process.env.EMAIL_PASS
            }
        });

        await transporter.sendMail({
            from:`"Cryptiecraft ICO" <${process.env.EMAIL_USER}>`,
            to,
            subject,
            html
        });

        console.log("Email send successfully");
    } catch (error) {
        console.error("Email error:",error);
    }
}