namespace System.Runtime.CompilerServices
{
    [System.AttributeUsage(System.AttributeTargets.Assembly)]
    public sealed class CompilationRelaxationsAttribute : System.Attribute
    {
        public CompilationRelaxationsAttribute(int relaxations) { }
    }

    [System.AttributeUsage(System.AttributeTargets.Assembly)]
    public sealed class RuntimeCompatibilityAttribute : System.Attribute
    {
        public bool WrapNonExceptionThrows { get; set; }
    }
}
