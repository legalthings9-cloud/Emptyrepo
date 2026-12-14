package fit.pace.daily;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;
import java.io.IOException;

public final class MealPhotoProvider extends ContentProvider {
 static Uri create(Context context) throws IOException {
  File folder=new File(context.getCacheDir(),"mealphotos");
  if(!folder.exists()&&!folder.mkdirs())throw new IOException("Camera cache unavailable");
  File[] files=folder.listFiles();
  if(files!=null)for(File file:files)
   if(System.currentTimeMillis()-file.lastModified()>3600000L)file.delete();
  File file=File.createTempFile("meal",".jpg",folder);
  return new Uri.Builder().scheme("content").authority(context.getPackageName()+".mealphotos")
   .appendPath(file.getName()).build();
 }

 @Override public boolean onCreate(){return true;}

 private File photoFile(Uri uri){
  String name=uri.getLastPathSegment();
  if(uri.getPathSegments().size()!=1||name==null||!name.matches("meal[0-9]+[.]jpg"))
   throw new IllegalArgumentException("Invalid photo URI");
  return new File(new File(getContext().getCacheDir(),"mealphotos"),name);
 }

 @Override public ParcelFileDescriptor openFile(Uri uri,String mode) throws FileNotFoundException {
  File file=photoFile(uri);
  if(!file.isFile())throw new FileNotFoundException();
  return ParcelFileDescriptor.open(file,ParcelFileDescriptor.parseMode(mode));
 }

 @Override public Cursor query(Uri uri,String[] projection,String selection,String[] args,String order){
  File file=photoFile(uri);
  String[] columns=projection==null?new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE}:projection;
  MatrixCursor cursor=new MatrixCursor(columns);
  MatrixCursor.RowBuilder row=cursor.newRow();
  for(String column:columns){
   if(OpenableColumns.DISPLAY_NAME.equals(column))row.add("Meal photo.jpg");
   else if(OpenableColumns.SIZE.equals(column))row.add(file.length());
   else row.add(null);
  }
  return cursor;
 }
 @Override public String getType(Uri uri){return "image/jpeg";}
 @Override public Uri insert(Uri uri,ContentValues values){throw new UnsupportedOperationException();}
 @Override public int update(Uri uri,ContentValues values,String selection,String[] args){throw new UnsupportedOperationException();}
 @Override public int delete(Uri uri,String selection,String[] args){return photoFile(uri).delete()?1:0;}
}
