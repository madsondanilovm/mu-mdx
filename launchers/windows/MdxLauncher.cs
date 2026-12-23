using System;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Net;
using System.Threading.Tasks;
using System.Windows.Forms;

internal sealed class Launcher : Form
{
    private const string GameUrl = "https://play.mumdx.com/";
    private const string BuildUrl = GameUrl + "build.json";
    private readonly Label status = new Label();

    [STAThread]
    private static void Main()
    {
        ServicePointManager.SecurityProtocol = SecurityProtocolType.Tls12;
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Launcher());
    }

    private Launcher()
    {
        Text = "MU MDx Online";
        ClientSize = new Size(560, 310);
        StartPosition = FormStartPosition.CenterScreen;
        FormBorderStyle = FormBorderStyle.FixedSingle;
        MaximizeBox = false;
        BackColor = Color.FromArgb(19, 15, 18);
        ForeColor = Color.FromArgb(244, 217, 171);
        DoubleBuffered = true;

        var title = new Label {
            Text = "MU MDx", Font = new Font("Georgia", 34, FontStyle.Bold),
            AutoSize = true, Location = new Point(34, 45), ForeColor = Color.FromArgb(232, 172, 97)
        };
        var subtitle = new Label {
            Text = "ONLINE  /  LAUNCHER", Font = new Font("Segoe UI", 10, FontStyle.Bold),
            AutoSize = true, Location = new Point(39, 117), ForeColor = Color.FromArgb(192, 144, 111)
        };
        status.Text = "Verificando a conexão...";
        status.Font = new Font("Segoe UI", 10);
        status.AutoSize = true;
        status.Location = new Point(39, 180);
        var play = new Button {
            Text = "Jogar agora", Font = new Font("Segoe UI", 12, FontStyle.Bold),
            FlatStyle = FlatStyle.Flat, BackColor = Color.FromArgb(133, 36, 29),
            ForeColor = Color.White, Size = new Size(190, 46), Location = new Point(39, 226)
        };
        play.FlatAppearance.BorderColor = Color.FromArgb(209, 145, 74);
        play.Click += (s, e) => {
            try { Process.Start(new ProcessStartInfo(GameUrl) { UseShellExecute = true }); }
            catch { status.Text = "Não foi possível abrir o navegador."; }
        };
        Controls.AddRange(new Control[] { title, subtitle, status, play });
        Shown += async (s, e) => {
            try {
                using (var client = new WebClient()) {
                    await client.DownloadStringTaskAsync(BuildUrl);
                }
                status.Text = "Servidor acessível. O jogo abrirá no navegador.";
            } catch { status.Text = "Sem conexão com o jogo. Tente novamente."; }
        };
    }

    protected override void OnPaint(PaintEventArgs e)
    {
        base.OnPaint(e);
        using (var brush = new LinearGradientBrush(ClientRectangle,
            Color.FromArgb(100, 36, 30), Color.FromArgb(19, 15, 18), 25f))
        {
            e.Graphics.FillRectangle(brush, 0, 0, ClientSize.Width, 7);
        }
    }
}
