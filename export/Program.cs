using System.Reflection;
using System.Text.Json;
using CodeWalker.GameFiles;

var gta = Environment.GetEnvironmentVariable("GTAV_DIR") ?? @"C:\Program Files\Rockstar Games\Grand Theft Auto V Legacy";
var outDir = Path.GetFullPath(args.Length > 0 ? args[0] : "data");
Directory.CreateDirectory(outDir);

GTA5Keys.LoadFromPath(gta, false, null);
var cache = new GameFileCache(2L << 30, 3600, gta, false, null, false, "Installers;_CommonRedist");
cache.EnableDlc = true;
cache.SelectedDlc = string.Empty;
cache.LoadAudio = false;
cache.DoFullStringIndex = true;
cache.Init(_ => { }, _ => { });

string Label(string key)
{
    if (string.IsNullOrEmpty(key) || key == "NULL") return "";
    var text = GlobalText.TryGetString(JenkHash.GenHash(key.ToLowerInvariant()));
    return string.IsNullOrEmpty(text) || text == "NULL" ? "" : text;
}

string Strip(string v, string prefix) => string.IsNullOrEmpty(v) ? "" : (v.StartsWith(prefix) ? v[prefix.Length..] : v).ToLowerInvariant();

var vehicles = cache.VehiclesInitDict.Values
    .GroupBy(v => v.modelName.ToLowerInvariant())
    .Select(g => g.Last())
    .OrderBy(v => v.modelName, StringComparer.OrdinalIgnoreCase)
    .Select(v => new object[] { v.modelName.ToLowerInvariant(), Label(v.gameName), Label(v.vehicleMakeName), Strip(v.vehicleClass, "VC_"), Strip(v.type, "VEHICLE_TYPE_") })
    .ToList();

var peds = cache.PedsInitDict.Values
    .GroupBy(p => p.Name.ToLowerInvariant())
    .Select(g => g.Last())
    .OrderBy(p => p.Name, StringComparer.OrdinalIgnoreCase)
    .Select(p => new object[] { p.Name.ToLowerInvariant(), (p.Pedtype ?? "").ToLowerInvariant() })
    .ToList();

var archetypes = (Dictionary<uint, Archetype>)typeof(GameFileCache).GetField("archetypeDict", BindingFlags.NonPublic | BindingFlags.Instance).GetValue(cache);
var vehicleNames = vehicles.Select(v => (string)v[0]).ToHashSet();
var pedNames = peds.Select(p => (string)p[0]).ToHashSet();
var props = archetypes.Values
    .Where(a => a is not MloArchetype)
    .Select(a => (name: JenkIndex.GetString(a.Hash), a))
    .Where(p => !string.IsNullOrEmpty(p.name) && !System.Text.RegularExpressions.Regex.IsMatch(p.name, "^(0x)?[0-9a-fA-F]{8}$|^\\d+$") && !vehicleNames.Contains(p.name.ToLowerInvariant()) && !pedNames.Contains(p.name.ToLowerInvariant()))
    .GroupBy(p => p.name.ToLowerInvariant())
    .Select(g => g.First())
    .OrderBy(p => p.name, StringComparer.OrdinalIgnoreCase)
    .Select(p => new object[] { p.name.ToLowerInvariant(), (int)Math.Round(p.a.BSRadius * 2), Path.GetFileNameWithoutExtension(p.a.Ytyp?.RpfFileEntry?.Name ?? "") })
    .ToList();

var ytyps = props.Select(p => (string)p[2]).Distinct().OrderBy(s => s).ToList();
var ytypIndex = ytyps.Select((s, i) => (s, i)).ToDictionary(p => p.s, p => p.i);
var data = new
{
    vehicles = new { model = vehicles.Select(v => v[0]), name = vehicles.Select(v => v[1]), make = vehicles.Select(v => v[2]), @class = vehicles.Select(v => v[3]), type = vehicles.Select(v => v[4]) },
    peds = new { model = peds.Select(p => p[0]), type = peds.Select(p => p[1]) },
    props = new { model = props.Select(p => p[0]), size = props.Select(p => p[1]), ytyp = props.Select(p => ytypIndex[(string)p[2]]) },
    ytyps,
};
File.WriteAllText(Path.Combine(outDir, "models.json"), JsonSerializer.Serialize(data));
Console.WriteLine($"vehicles {vehicles.Count}, peds {peds.Count}, props {props.Count}, ytyps {ytyps.Count}");