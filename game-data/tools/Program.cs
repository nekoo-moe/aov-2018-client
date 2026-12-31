using System.Reflection;
using System.Runtime.Loader;
using System.Text.Encodings.Web;
using System.Text.Json;

if (args.Length != 4)
{
    Console.Error.WriteLine("Usage: ExtractNative <managed-directory> <input.bytes> <ResData-type> <output.json>");
    return 1;
}

string managedDirectory = Path.GetFullPath(args[0]);
AssemblyLoadContext.Default.Resolving += (_, name) =>
{
    string path = Path.Combine(managedDirectory, name.Name + ".dll");
    return File.Exists(path) ? AssemblyLoadContext.Default.LoadFromAssemblyPath(path) : null;
};
Assembly gameTypes = AssemblyLoadContext.Default.LoadFromAssemblyPath(Path.Combine(managedDirectory, "Assembly-CSharp-firstpass.dll"));
Type recordType = gameTypes.GetType("ResData." + args[2], throwOnError: true)!;
Type bufferType = gameTypes.GetType("tsf4g_tdr_csharp.TdrReadBuf", throwOnError: true)!;
MethodInfo unpack = recordType.GetMethod("unpack", [bufferType.MakeByRefType(), typeof(uint)])!;
MethodInfo disableEndian = bufferType.GetMethod("disableEndian")!;
MethodInfo usedSize = bufferType.GetMethod("getUsedSize")!;

byte[] table = File.ReadAllBytes(args[1]);
if (table.Length < 140) throw new InvalidDataException("Databin header is shorter than 140 bytes");
var records = new List<Dictionary<string, object?>>();
int offset = 140;
while (offset < table.Length)
{
    if (offset + 4 > table.Length) throw new InvalidDataException("Truncated record length");
    int length = BitConverter.ToInt32(table, offset);
    offset += 4;
    if (length <= 0 || offset + length > table.Length) throw new InvalidDataException($"Invalid record length {length} at {offset - 4}");
    byte[] bytes = table.AsSpan(offset, length).ToArray();
    object buffer = Activator.CreateInstance(bufferType, [bytes, length])!;
    disableEndian.Invoke(buffer, null);
    object record = Activator.CreateInstance(recordType)!;
    object? result = unpack.Invoke(record, [buffer, 0u]);
    if (Convert.ToInt32(result) != 0) throw new InvalidDataException($"Record {records.Count} unpack failed with {result}");
    if ((int)usedSize.Invoke(buffer, null)! != length) throw new InvalidDataException($"Record {records.Count} has trailing bytes");
    records.Add(ReadFields(record));
    offset += length;
}

var output = new
{
    sourceFile = Path.GetFileName(args[1]),
    sourceType = recordType.FullName,
    sourceByteLength = table.Length,
    sourceSha256 = Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(table)).ToLowerInvariant(),
    recordCount = records.Count,
    records
};
File.WriteAllText(args[3], JsonSerializer.Serialize(output, new JsonSerializerOptions
{
    WriteIndented = true,
    Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
}) + Environment.NewLine);
Console.WriteLine($"{recordType.Name}: {records.Count} records, {table.Length} bytes -> {args[3]}");
return 0;

static Dictionary<string, object?> ReadFields(object record)
{
    var fields = new Dictionary<string, object?>();
    foreach (FieldInfo field in record.GetType().GetFields(BindingFlags.Public | BindingFlags.Instance))
    {
        if (field.Name.EndsWith("_ByteArray", StringComparison.Ordinal)) continue;
        object? value = field.GetValue(record);
        if (value is Array array && field.FieldType.GetElementType() is Type elementType && !elementType.IsPrimitive && elementType != typeof(string))
        {
            fields[field.Name] = array.Cast<object>().Select(ReadFields).ToArray();
        }
        else if (value == null || value is string || value.GetType().IsPrimitive || value is Array)
        {
            fields[field.Name] = value;
        }
    }
    return fields;
}
