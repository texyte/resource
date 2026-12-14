# Texyte C# style – example files

Condensed from the Texyte framework. Paths are relative to the project folder.

## Interface – `Data/Contract/Storage/IFileStorage.cs`

```csharp
namespace Texyte.Framework.Data.Contract.Storage
{
    using System;
    using System.IO;

    public interface IFileStorage : IDisposable
    {
        /// <summary>
        /// Absolute path to the storage directory
        /// </summary>
        string StoragePath { get; }

        bool Exists(Guid id);

        Guid Put(Stream sourceStream, string name);

        Stream GetStream(Guid id);
    }
}
```

## Implementation – `Data/Storage/DriveFileStorage.cs`

```csharp
namespace Texyte.Framework.Data.Storage
{
    using System;
    using System.IO;

    using Texyte.Framework.Data.Contract.Storage;
    using Texyte.Framework.Utility;

    public sealed class DriveFileStorage : IFileStorage
    {
        /// <summary>
        /// Suffix for the storage path
        /// </summary>
        private const string StorageSuffix = "storage";

        private static readonly IXmlSerializer XmlSerializer = new XmlSerializer();

        private readonly object fileLock = new object();

        private bool isDisposed;

        public DriveFileStorage(string basePath)
        {
            if (string.IsNullOrWhiteSpace(basePath))
            {
                throw new ArgumentNullException(nameof(basePath));
            }

            this.StoragePath = string.Concat(basePath.TrimEnd('\\'), '\\', StorageSuffix, '\\');
        }

        ~DriveFileStorage()
        {
            this.Dispose(false);
        }

        /// <inheritdoc/>
        public string StoragePath { get; }

        /// <inheritdoc/>
        public bool Exists(Guid id)
        {
            return File.Exists(this.GetStoragePath(id));
        }

        /// <inheritdoc/>
        public Guid Put(Stream sourceStream, string name)
        {
            lock (this.fileLock)
            {
                Guid id = Guid.NewGuid();

                using (FileStream targetStream = File.Create(this.GetStoragePath(id)))
                {
                    sourceStream.CopyTo(targetStream);
                }

                return id;
            }
        }

        /// <inheritdoc/>
        public Stream GetStream(Guid id)
        {
            if (!this.Exists(id))
            {
                throw new FileNotFoundException("The specified file could not be found in the storage.", id.ToString());
            }

            return File.OpenRead(this.GetStoragePath(id));
        }

        public void Dispose()
        {
            this.Dispose(true);
            GC.SuppressFinalize(this);
        }

        private void Dispose(bool disposing)
        {
            if (this.isDisposed)
            {
                return;
            }

            this.isDisposed = true;
        }

        private string GetStoragePath(Guid id)
        {
            return string.Concat(this.StoragePath, id.ToString("N"));
        }
    }
}
```

## Enum – `Channel/ChannelState.cs`

```csharp
namespace Texyte.Framework.Channel
{
    public enum ChannelState
    {
        Unknown = 0,

        Open = 1,

        Closed = 2
    }
}
```

## Event – `Channel/Event/StateChangedEventArgs.cs` and `StateChangedEventHandler.cs`

```csharp
namespace Texyte.Framework.Channel.Event
{
    using System;

    public sealed class StateChangedEventArgs : EventArgs
    {
        public StateChangedEventArgs(ChannelState current, ChannelState previous = ChannelState.Unknown)
        {
            this.Current = current;
            this.Previous = previous;
        }

        public ChannelState Current { get; }

        public ChannelState Previous { get; }
    }
}
```

```csharp
namespace Texyte.Framework.Channel.Event
{
    public delegate void StateChangedEventHandler(object sender, StateChangedEventArgs e);
}
```

## Exception – `Channel/Exception/ChannelException.cs`

```csharp
namespace Texyte.Framework.Channel.Exception
{
    public sealed class ChannelException : System.Exception
    {
        public ChannelException(string message)
            : base(message)
        {
        }
    }
}
```

## Extension – `Converter/Extension/ConverterExtension.cs`

```csharp
namespace Texyte.Framework.Converter.Extension
{
    using System;
    using System.Collections.Generic;
    using System.Linq;

    using Texyte.Framework.Converter.Contract;

    public static class ConverterExtension
    {
        public static TTarget Convert<TSource, TTarget>(this IConverter<TSource, TTarget> converter, TSource value, Action<TTarget> customAssignment)
        {
            TTarget target = converter.Convert(value);

            customAssignment?.Invoke(target);

            return target;
        }

        public static IEnumerable<TTarget> Convert<TSource, TTarget>(this IConverter<TSource, TTarget> converter, IEnumerable<TSource> value)
        {
            return value.Select(converter.Convert);
        }
    }
}
```

## Async provider – `Protocol/Provider/ProtocolProvider.cs`

```csharp
namespace Texyte.Framework.Api.Protocol.Provider
{
    using System;
    using System.Threading;
    using System.Threading.Tasks;

    using Newtonsoft.Json;

    using Texyte.Framework.Api.Protocol.Contract.Provider;
    using Texyte.Framework.Logging.Extension;
    using Texyte.Framework.Network.Contract.Provider;

    public sealed class ProtocolProvider : IProtocolProvider
    {
        private readonly INetworkProvider protocolNetworkProvider;

        public ProtocolProvider(INetworkProvider protocolNetworkProvider)
        {
            this.protocolNetworkProvider = protocolNetworkProvider ?? throw new ArgumentNullException(nameof(protocolNetworkProvider));
        }

        /// <inheritdoc/>
        public async Task EventAsync(string message, CancellationToken cancellationToken = default)
        {
            try
            {
                await this.protocolNetworkProvider.PostAsync("events", message, cancellationToken).ConfigureAwait(false);
            }
            catch (Exception ex)
            {
                this.GetLog().Error("Protocol EventAsync failed", ex);
            }
        }
    }
}
```

## Unit test – `Texyte.Framework.Core.UnitTest/Extension/DateTimeExtensionUnitTest.cs`

```csharp
namespace Texyte.Framework.UnitTest.Extension
{
    using System;

    using Microsoft.VisualStudio.TestTools.UnitTesting;

    using Texyte.Framework.Extension;

    [TestClass]
    public sealed class DateTimeExtensionUnitTest
    {
        [TestMethod]
        public void DateTimeExtensionToStartOfDayTest()
        {
            // Arrange
            DateTime timestamp = new DateTime(2026, 6, 1, 12, 0, 0);

            // Act
            DateTime result = timestamp.ToStartOfDay();

            // Assert
            Assert.AreEqual(timestamp.Date, result);
        }
    }
}
```

## Example program – `Texyte.Framework.Core.Example/Program.cs`

```csharp
namespace Texyte.Framework.Example
{
    using System;
    using System.Threading;
    using System.Threading.Tasks;

    /// <summary>
    /// Sample implementation
    /// </summary>
    public sealed class Program
    {
        public static async Task Main(string[] args)
        {
            await new Program().ExecuteAsync().ConfigureAwait(false);
        }

        private async Task ExecuteAsync(CancellationToken cancellationToken = default)
        {
            await Task.Delay(100, cancellationToken).ConfigureAwait(false);
            Console.WriteLine("Done");
        }
    }
}
```
