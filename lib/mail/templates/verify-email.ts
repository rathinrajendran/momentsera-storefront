type VerifyEmailParams = {
  fullName: string;
  verificationUrl: string;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function getVerifyEmailTemplate({
  fullName,
  verificationUrl,
}: VerifyEmailParams) {
  const safeName = escapeHtml(fullName);
  const safeUrl = escapeHtml(verificationUrl);

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />
  <title>Verify your Moments Era email</title>
</head>

<body
  style="
    margin:0;
    padding:0;
    background:#f7f5f1;
    font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;
    color:#242424;
  "
>
  <table
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    style="background:#f7f5f1;padding:40px 16px;"
  >
    <tr>
      <td align="center">

        <table
          width="100%"
          cellpadding="0"
          cellspacing="0"
          border="0"
          style="
            max-width:600px;
            background:#ffffff;
            border:1px solid #e8e4dd;
            border-radius:12px;
            overflow:hidden;
          "
        >

          <!-- Logo / Header -->
          <tr>
            <td
              align="center"
              style="
                padding:38px 30px 28px;
                border-bottom:1px solid #eeeae3;
              "
            >
              <div
                style="
                  font-size:27px;
                  line-height:1;
                  font-weight:600;
                  letter-spacing:-1px;
                  color:#202020;
                "
              >
                Moments Era
              </div>

              <div
                style="
                  margin-top:9px;
                  font-size:10px;
                  letter-spacing:3px;
                  text-transform:uppercase;
                  color:#8b887f;
                "
              >
                Create your moment
              </div>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:42px 38px 36px;">

              <p
                style="
                  margin:0 0 20px;
                  font-size:16px;
                  line-height:1.6;
                  color:#292929;
                "
              >
                Hello ${safeName},
              </p>

              <h1
                style="
                  margin:0 0 18px;
                  font-size:28px;
                  line-height:1.25;
                  font-weight:600;
                  letter-spacing:-0.5px;
                  color:#202020;
                "
              >
                Welcome to Moments Era
              </h1>

              <p
                style="
                  margin:0 0 28px;
                  font-size:15px;
                  line-height:1.7;
                  color:#66635d;
                "
              >
                Thank you for creating your account.
                Please verify your email address to activate your
                Moments Era account and continue creating beautiful
                invitation experiences.
              </p>

              <!-- Button -->
              <table
                cellpadding="0"
                cellspacing="0"
                border="0"
                width="100%"
                style="margin:0 0 28px;"
              >
                <tr>
                  <td align="center">

                    <a
                      href="${safeUrl}"
                      target="_blank"
                      style="
                        display:inline-block;
                        padding:14px 30px;
                        background:#222222;
                        color:#ffffff;
                        text-decoration:none;
                        font-size:14px;
                        font-weight:600;
                        border-radius:7px;
                        letter-spacing:0.1px;
                      "
                    >
                      Verify Email Address
                    </a>

                  </td>
                </tr>
              </table>

              <p
                style="
                  margin:0 0 18px;
                  font-size:13px;
                  line-height:1.6;
                  color:#88847c;
                  text-align:center;
                "
              >
                This verification link will expire in 24 hours.
              </p>

              <div
                style="
                  height:1px;
                  background:#eeeae3;
                  margin:28px 0;
                "
              ></div>

              <p
                style="
                  margin:0 0 10px;
                  font-size:12px;
                  line-height:1.5;
                  color:#99958c;
                "
              >
                If the button doesn't work, copy and paste the following
                link into your browser:
              </p>

              <p
                style="
                  margin:0;
                  font-size:12px;
                  line-height:1.6;
                  word-break:break-all;
                "
              >
                <a
                  href="${safeUrl}"
                  target="_blank"
                  style="color:#5d766d;text-decoration:none;"
                >
                  ${safeUrl}
                </a>
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td
              align="center"
              style="
                padding:24px 30px;
                background:#faf9f7;
                border-top:1px solid #eeeae3;
              "
            >
              <p
                style="
                  margin:0 0 7px;
                  font-size:12px;
                  color:#77736b;
                "
              >
                Moments Era
              </p>

              <p
                style="
                  margin:0;
                  font-size:11px;
                  color:#aaa69e;
                "
              >
                © 2026 Moments Era. All rights reserved.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>
</body>
</html>
`;

  const text = `
Hello ${fullName},

Welcome to Moments Era.

Thank you for creating your account. Please verify your email address to activate your Moments Era account.

Verify your email:
${verificationUrl}

This verification link will expire in 24 hours.

If you did not create a Moments Era account, you can safely ignore this email.

© 2026 Moments Era. All rights reserved.
`;

  return {
    html,
    text,
  };
}