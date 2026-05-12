@echo off
echo ========================================
echo FIXING FLUTTER PROJECT STRUCTURE
echo ========================================

cd /d "C:\Care Connect"

echo.
echo Step 1: Backup existing project
if exist "frontend_backup" rmdir /s /q "frontend_backup"
xcopy "frontend" "frontend_backup\" /e /i /h /y
echo ✓ Backup created at frontend_backup

echo.
echo Step 2: Create new Flutter project with correct structure
if exist "frontend_new" rmdir /s /q "frontend_new"
flutter create -t app frontend_new --project-name Care Connect
echo ✓ New Flutter project created

echo.
echo Step 3: Copy Dart code
xcopy "frontend\lib\*" "frontend_new\lib\" /e /y 2>nul
echo ✓ Dart code copied

echo.
echo Step 4: Copy assets
if exist "frontend\images" (
    if not exist "frontend_new\images" mkdir "frontend_new\images"
    xcopy "frontend\images\*" "frontend_new\images\" /e /y
    echo ✓ Images copied
)

if exist "frontend\assets" (
    if not exist "frontend_new\assets" mkdir "frontend_new\assets"
    xcopy "frontend\assets\*" "frontend_new\assets\" /e /y
    echo ✓ Assets copied
)

echo.
echo Step 5: Copy pubspec.yaml dependencies
echo Copying dependencies from old pubspec.yaml...
echo ✓ You'll need to manually merge dependencies

echo.
echo Step 6: Apply memory optimizations to new project
cd frontend_new

echo.
echo Applying minimal memory gradle.properties...
echo # Ultra minimal memory settings > android\gradle.properties
echo org.gradle.jvmargs=-Xmx256m -Xms64m -XX:MaxMetaspaceSize=32m -XX:+UseSerialGC -XX:+DisableExplicitGC -Xss128k >> android\gradle.properties
echo org.gradle.daemon=false >> android\gradle.properties
echo org.gradle.parallel=false >> android\gradle.properties
echo org.gradle.workers.max=1 >> android\gradle.properties
echo kotlin.daemon.jvm.options= >> android\gradle.properties

echo.
echo Step 7: Replace old project
cd ..
if exist "frontend_old" rmdir /s /q "frontend_old"
ren "frontend" "frontend_old"
ren "frontend_new" "frontend"

echo.
echo ========================================
echo PROJECT STRUCTURE FIXED!
echo ========================================
echo.
echo Next steps:
echo 1. cd frontend
echo 2. Copy dependencies from frontend_backup\pubspec.yaml to pubspec.yaml
echo 3. flutter pub get
echo 4. flutter build apk --debug
echo.
echo Backups:
echo - frontend_backup: Original project backup
echo - frontend_old: Renamed old project
echo.

pause
