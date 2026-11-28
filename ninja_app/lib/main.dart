import 'dart:io';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:webview_flutter/webview_flutter.dart';
import 'package:webview_flutter_android/webview_flutter_android.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  await SystemChrome.setPreferredOrientations([
    DeviceOrientation.landscapeLeft,
    DeviceOrientation.landscapeRight,
  ]);
  await SystemChrome.setEnabledSystemUIMode(SystemUiMode.immersiveSticky);

  runApp(const NinjaGameApp());
}

class NinjaGameApp extends StatelessWidget {
  const NinjaGameApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Ninja Arashi: Shadow Blade',
      debugShowCheckedModeBanner: false,
      theme: ThemeData.dark().copyWith(
        scaffoldBackgroundColor: Colors.black,
      ),
      home: const GameScreen(),
    );
  }
}

class GameScreen extends StatefulWidget {
  const GameScreen({super.key});

  @override
  State<GameScreen> createState() => _GameScreenState();
}

class _GameScreenState extends State<GameScreen> {
  HttpServer? _server;
  late final WebViewController _controller;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _startLocalServerAndLoad();
  }

  Future<void> _startLocalServerAndLoad() async {
    try {
      _server = await HttpServer.bind(InternetAddress.loopbackIPv4, 0);
      final port = _server!.port;

      _server!.listen((HttpRequest request) async {
        String path = request.uri.path;
        if (path == '/' || path.isEmpty) {
          path = '/index.html';
        }
        final assetKey = 'assets/www${path.startsWith('/') ? path : '/$path'}';

        try {
          final byteData = await rootBundle.load(assetKey);
          final bytes = byteData.buffer.asUint8List();

          if (path.endsWith('.html')) {
            request.response.headers.contentType = ContentType.html;
          } else if (path.endsWith('.css')) {
            request.response.headers.contentType =
                ContentType('text', 'css', charset: 'utf-8');
          } else if (path.endsWith('.js')) {
            request.response.headers.contentType =
                ContentType('application', 'javascript', charset: 'utf-8');
          } else if (path.endsWith('.png')) {
            request.response.headers.contentType = ContentType('image', 'png');
          } else if (path.endsWith('.svg')) {
            request.response.headers.contentType =
                ContentType('image', 'svg+xml');
          } else if (path.endsWith('.json')) {
            request.response.headers.contentType = ContentType.json;
          }

          request.response.headers.add('Access-Control-Allow-Origin', '*');
          request.response.add(bytes);
          await request.response.close();
        } catch (e) {
          request.response.statusCode = HttpStatus.notFound;
          await request.response.close();
        }
      });

      _initWebView('http://127.0.0.1:$port/');
    } catch (e) {
      _initWebView(null);
    }
  }

  void _initWebView(String? localUrl) {
    _controller = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(Colors.black)
      ..setNavigationDelegate(
        NavigationDelegate(
          onPageFinished: (url) {
            if (mounted) {
              setState(() {
                _isLoading = false;
              });
            }
          },
        ),
      );

    if (_controller.platform is AndroidWebViewController) {
      final androidController =
          _controller.platform as AndroidWebViewController;
      androidController.setMediaPlaybackRequiresUserGesture(false);
    }

    if (localUrl != null) {
      _controller.loadRequest(Uri.parse(localUrl));
    } else {
      _controller.loadFlutterAsset('assets/www/index.html');
    }
  }

  @override
  void dispose() {
    _server?.close(force: true);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Colors.black,
      body: Stack(
        children: [
          WebViewWidget(controller: _controller),
          if (_isLoading)
            Container(
              color: Colors.black,
              child: const Center(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    CircularProgressIndicator(
                      color: Color(0xFF00F0FF),
                    ),
                    SizedBox(height: 18),
                    Text(
                      'NINJA ARASHI : SHADOW BLADE',
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 16,
                        letterSpacing: 3,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ),
        ],
      ),
    );
  }
}
