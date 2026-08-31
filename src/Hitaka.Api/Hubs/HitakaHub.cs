using Microsoft.AspNetCore.SignalR;

namespace Hitaka.Api.Hubs;

public class HitakaHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        await base.OnDisconnectedAsync(exception);
    }
}
