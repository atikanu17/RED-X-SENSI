-keep class com.redxsensi.app.IntegrityGuard { *; }
-repackageclasses 'rx'
-allowaccessmodification
-renamesourcefileattribute SourceFile
-assumenosideeffects class android.util.Log {
    public static int d(...);
    public static int v(...);
    public static int i(...);
}
